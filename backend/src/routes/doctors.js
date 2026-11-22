const express = require("express");
const mongoose = require("mongoose");
const Doctor = require("../models/Doctor");
const Review = require("../models/Review");
const Appointment = require("../models/Appointment");
const { authenticate } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { reviewSchema } = require("../utils/schemas");
const { availableSlots } = require("../services/slots");
const { recordAudit } = require("../services/audit");

const router = express.Router();

router.get("/", async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
  const filter = { isActive: true };
  if (req.query.speciality) filter.speciality = new RegExp(escapeRegex(String(req.query.speciality).slice(0, 80)), "i");
  if (req.query.city) filter["address.city"] = new RegExp(escapeRegex(String(req.query.city).slice(0, 100)), "i");
  if (req.query.minFee || req.query.maxFee) {
    filter.fees = {};
    if (Number.isFinite(Number(req.query.minFee))) filter.fees.$gte = Math.max(0, Number(req.query.minFee));
    if (Number.isFinite(Number(req.query.maxFee))) filter.fees.$lte = Math.max(0, Number(req.query.maxFee));
  }
  if (req.query.q) {
    const query = escapeRegex(String(req.query.q).slice(0, 80));
    filter.$or = [{ name: new RegExp(query, "i") }, { speciality: new RegExp(query, "i") }];
  }

  const [doctors, total] = await Promise.all([
    Doctor.find(filter).sort({ name: 1 }).skip((page - 1) * limit).limit(limit).lean(),
    Doctor.countDocuments(filter),
  ]);
  const ids = doctors.map((doctor) => doctor._id);
  const ratings = await Review.aggregate([
    { $match: { doctor: { $in: ids }, moderationStatus: "approved" } },
    { $group: { _id: "$doctor", average: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  const byDoctor = new Map(ratings.map((rating) => [rating._id.toString(), rating]));
  return res.json({
    doctors: doctors.map((doctor) => ({
      ...doctor,
      rating: byDoctor.get(doctor._id.toString())?.average ?? null,
      reviewCount: byDoctor.get(doctor._id.toString())?.count ?? 0,
    })),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

router.get("/:doctorId", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.doctorId)) return res.status(400).json({ message: "Invalid doctor id." });
  const doctor = await Doctor.findOne({ _id: req.params.doctorId, isActive: true }).lean();
  if (!doctor) return res.status(404).json({ message: "Doctor not found." });
  const [rating, reviews] = await Promise.all([
    Review.aggregate([
      { $match: { doctor: doctor._id, moderationStatus: "approved" } },
      { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]),
    Review.find({ doctor: doctor._id, moderationStatus: "approved" })
      .populate("patient", "name").sort({ createdAt: -1 }).limit(10).lean(),
  ]);
  return res.json({
    doctor: { ...doctor, rating: rating[0]?.average ?? null, reviewCount: rating[0]?.count ?? 0 },
    reviews,
  });
});

router.get("/:doctorId/slots", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.doctorId)) return res.status(400).json({ message: "Invalid doctor id." });
  const doctor = await Doctor.findOne({ _id: req.params.doctorId, isActive: true });
  if (!doctor) return res.status(404).json({ message: "Doctor not found." });
  const date = String(req.query.date || "");
  const slots = await availableSlots(doctor, date);
  return res.json({ date, timezone: "UTC", slots });
});

router.get("/:doctorId/reviews", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.doctorId)) return res.status(400).json({ message: "Invalid doctor id." });
  const reviews = await Review.find({
    doctor: req.params.doctorId,
    moderationStatus: "approved",
  }).populate("patient", "name").sort({ createdAt: -1 }).limit(50).lean();
  return res.json({ reviews });
});

router.post("/:doctorId/reviews", authenticate, validate(reviewSchema), async (req, res) => {
  if (req.user.role !== "patient") return res.status(403).json({ message: "Only patients can submit reviews." });
  if (!mongoose.isValidObjectId(req.params.doctorId)) return res.status(400).json({ message: "Invalid doctor id." });
  const appointment = await Appointment.findOne({
    patient: req.user._id,
    doctor: req.params.doctorId,
    status: "completed",
  }).sort({ slot: -1 });
  if (!appointment) return res.status(403).json({ message: "A completed appointment is required to review this doctor." });

  const review = await Review.create({
    patient: req.user._id,
    doctor: req.params.doctorId,
    appointment: appointment._id,
    rating: req.body.rating,
    comment: req.body.comment,
  });
  await recordAudit({ actor: req.user, action: "review.created", entityType: "review", entityId: review._id.toString() });
  return res.status(201).json({ review });
});

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = router;
