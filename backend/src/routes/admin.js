const express = require("express");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const Review = require("../models/Review");
const AuditLog = require("../models/AuditLog");
const { authenticate, allowRoles } = require("../middleware/auth");
const { recordAudit } = require("../services/audit");

const router = express.Router();
router.use(authenticate, allowRoles("admin"));

router.get("/analytics", async (_req, res) => {
  const [users, doctors, appointments, pendingReviews, appointmentStatuses] = await Promise.all([
    User.countDocuments(),
    Doctor.countDocuments({ isActive: true }),
    Appointment.countDocuments(),
    Review.countDocuments({ moderationStatus: "pending" }),
    Appointment.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
  ]);
  return res.json({
    users,
    doctors,
    appointments,
    pendingReviews,
    appointmentStatuses: Object.fromEntries(appointmentStatuses.map(({ _id, count }) => [_id, count])),
  });
});

router.get("/users", async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25));
  const [users, total] = await Promise.all([
    User.find().select("-password").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    User.countDocuments(),
  ]);
  return res.json({ users, pagination: { page, limit, total } });
});

router.patch("/users/:userId/status", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.userId)) return res.status(400).json({ message: "Invalid user id." });
  if (req.params.userId === req.user._id.toString()) return res.status(400).json({ message: "You cannot deactivate your own account." });
  if (typeof req.body?.isActive !== "boolean") return res.status(400).json({ message: "isActive must be true or false." });
  const user = await User.findByIdAndUpdate(req.params.userId, { isActive: req.body.isActive }, { new: true }).select("-password");
  if (!user) return res.status(404).json({ message: "User not found." });
  await recordAudit({ actor: req.user, action: user.isActive ? "user.activated" : "user.deactivated", entityType: "user", entityId: user._id.toString() });
  return res.json({ user });
});

router.post("/doctors", async (req, res) => {
  const input = req.body ?? {};
  const required = ["name", "email", "password", "speciality"];
  if (required.some((key) => typeof input[key] !== "string" || !input[key].trim())) {
    return res.status(400).json({ message: "name, email, password and speciality are required." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) || input.password.length < 10 || input.password.length > 128) {
    return res.status(400).json({ message: "Provide a valid email and a password of at least 10 characters." });
  }
  const email = input.email.trim().toLowerCase();
  if (await User.exists({ email })) return res.status(409).json({ message: "An account with this email already exists." });
  const user = await User.create({
    name: input.name.trim().slice(0, 100),
    email,
    password: await bcrypt.hash(input.password, 12),
    role: "doctor",
  });
  try {
    const doctor = await Doctor.create({
      user: user._id,
      name: user.name,
      speciality: input.speciality.trim().slice(0, 80),
      degree: typeof input.degree === "string" ? input.degree.trim().slice(0, 100) : "MBBS",
      fees: Number.isFinite(Number(input.fees)) ? Math.max(0, Number(input.fees)) : 0,
      experienceYears: Number.isFinite(Number(input.experienceYears)) ? Math.max(0, Math.min(80, Number(input.experienceYears))) : 0,
      availability: Array.isArray(input.availability) ? input.availability : [],
    });
    await recordAudit({ actor: req.user, action: "doctor.created", entityType: "doctor", entityId: doctor._id.toString() });
    return res.status(201).json({ doctor });
  } catch (error) {
    await User.findByIdAndDelete(user._id);
    throw error;
  }
});

router.patch("/doctors/:doctorId", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.doctorId)) return res.status(400).json({ message: "Invalid doctor id." });
  const allowed = ["name", "speciality", "degree", "experienceYears", "about", "fees", "address", "availability", "isActive"];
  const update = Object.fromEntries(Object.entries(req.body ?? {}).filter(([key]) => allowed.includes(key)));
  if (!Object.keys(update).length) return res.status(400).json({ message: "No editable doctor fields were provided." });
  const doctor = await Doctor.findByIdAndUpdate(req.params.doctorId, update, { new: true, runValidators: true });
  if (!doctor) return res.status(404).json({ message: "Doctor not found." });
  await recordAudit({ actor: req.user, action: "doctor.updated", entityType: "doctor", entityId: doctor._id.toString() });
  return res.json({ doctor });
});

router.get("/reviews", async (req, res) => {
  const status = ["pending", "approved", "rejected"].includes(req.query.status) ? req.query.status : "pending";
  const reviews = await Review.find({ moderationStatus: status })
    .populate("patient", "name")
    .populate("doctor", "name speciality")
    .sort({ createdAt: -1 }).limit(100);
  return res.json({ reviews });
});

router.patch("/reviews/:reviewId/moderation", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.reviewId)) return res.status(400).json({ message: "Invalid review id." });
  if (!["approved", "rejected"].includes(req.body?.status)) return res.status(400).json({ message: "status must be approved or rejected." });
  const review = await Review.findByIdAndUpdate(
    req.params.reviewId,
    { moderationStatus: req.body.status },
    { new: true, runValidators: true }
  );
  if (!review) return res.status(404).json({ message: "Review not found." });
  await recordAudit({ actor: req.user, action: `review.${req.body.status}`, entityType: "review", entityId: review._id.toString() });
  return res.json({ review });
});

router.get("/export/:type", async (req, res) => {
  let rows;
  if (req.params.type === "doctors") {
    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    rows = [["name", "speciality", "city", "fees", "active"], ...doctors.map((doctor) => [
      doctor.name, doctor.speciality, doctor.address?.city, doctor.fees, doctor.isActive,
    ])];
  } else if (req.params.type === "appointments") {
    const appointments = await Appointment.find().populate("doctor", "name").sort({ slot: -1 }).limit(10000).lean();
    rows = [["appointmentId", "doctor", "slotUtc", "status"], ...appointments.map((appointment) => [
      appointment._id, appointment.doctor?.name, appointment.slot?.toISOString(), appointment.status,
    ])];
  } else {
    return res.status(400).json({ message: "Export type must be doctors or appointments." });
  }
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  await recordAudit({ actor: req.user, action: "admin.csv_exported", entityType: req.params.type });
  res.type("text/csv").attachment(`mediscript-${req.params.type}.csv`);
  return res.send(csv);
});

router.get("/audit-logs", async (req, res) => {
  const limit = Math.min(200, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));
  const logs = await AuditLog.find().populate("actor", "name email role").sort({ createdAt: -1 }).limit(limit).lean();
  return res.json({ logs });
});

function csvCell(value) {
  let text = value == null ? "" : String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

module.exports = router;
