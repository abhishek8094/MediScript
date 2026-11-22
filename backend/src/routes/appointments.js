const express = require("express");
const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const { authenticate } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { appointmentSchema } = require("../utils/schemas");
const { availableSlots } = require("../services/slots");
const { createNotification } = require("../services/notifications");
const { recordAudit } = require("../services/audit");

const router = express.Router();
router.use(authenticate);

router.post("/", validate(appointmentSchema), async (req, res) => {
  if (req.user.role !== "patient") return res.status(403).json({ message: "Only patients can book appointments." });
  const doctor = await Doctor.findOne({ _id: req.body.doctorId, isActive: true }).populate("user", "name email");
  if (!doctor) return res.status(404).json({ message: "Doctor not found." });

  const slot = new Date(req.body.slot);
  const slots = await availableSlots(doctor, slot.toISOString().slice(0, 10));
  if (!slots.includes(slot.toISOString())) return res.status(409).json({ message: "That appointment slot is no longer available." });

  let appointment;
  try {
    appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctor._id,
      slot,
      slotKey: `${doctor._id.toString()}:${slot.toISOString()}`,
    });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "That appointment slot was just booked. Please choose another time." });
    throw error;
  }

  const populated = await appointment.populate([
    { path: "patient", select: "name email" },
    { path: "doctor", select: "name speciality fees user", populate: { path: "user", select: "name email" } },
  ]);
  const io = req.app.locals.io;
  const message = `Appointment with ${doctor.name} is booked for ${slot.toISOString()}.`;
  await Promise.all([
    createNotification({
      io,
      user: req.user,
      type: "appointment_booked",
      title: "Appointment booked",
      message,
      appointment,
      email: req.user.email,
      emailSubject: "MediScript appointment confirmation",
    }),
    createNotification({
      io,
      user: doctor.user,
      type: "appointment_booked",
      title: "New appointment",
      message: `A patient booked an appointment for ${slot.toISOString()}.`,
      appointment,
      email: doctor.user.email,
      emailSubject: "MediScript: new appointment",
    }),
  ]);
  await recordAudit({ actor: req.user, action: "appointment.booked", entityType: "appointment", entityId: appointment._id.toString() });
  return res.status(201).json({ appointment: populated });
});

router.get("/me", async (req, res) => {
  const appointments = await Appointment.find({ patient: req.user._id })
    .populate({ path: "doctor", select: "name speciality degree fees address imageUrl user", populate: { path: "user", select: "name email" } })
    .sort({ slot: -1 });
  return res.json({ appointments });
});

router.patch("/:appointmentId/cancel", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.appointmentId)) return res.status(400).json({ message: "Invalid appointment id." });
  const appointment = await Appointment.findOne({ _id: req.params.appointmentId, patient: req.user._id })
    .populate("doctor", "name user")
    .populate("patient", "name email");
  if (!appointment) return res.status(404).json({ message: "Appointment not found." });
  if (!["booked", "confirmed"].includes(appointment.status)) {
    return res.status(409).json({ message: "This appointment can no longer be cancelled." });
  }

  appointment.status = "cancelled";
  appointment.slotKey = undefined;
  appointment.cancelReason = typeof req.body?.reason === "string" ? req.body.reason.trim().slice(0, 300) : "";
  await appointment.save();
  const doctorUser = await require("../models/User").findById(appointment.doctor.user);
  const message = `Appointment with ${appointment.doctor.name} on ${appointment.slot.toISOString()} was cancelled.`;
  await Promise.all([
    createNotification({
      io: req.app.locals.io,
      user: appointment.patient,
      type: "appointment_cancelled",
      title: "Appointment cancelled",
      message,
      appointment,
      email: appointment.patient.email,
      emailSubject: "MediScript appointment cancellation",
    }),
    doctorUser && createNotification({
      io: req.app.locals.io,
      user: doctorUser,
      type: "appointment_cancelled",
      title: "Appointment cancelled",
      message: `An appointment on ${appointment.slot.toISOString()} was cancelled.`,
      appointment,
      email: doctorUser.email,
      emailSubject: "MediScript: appointment cancelled",
    }),
  ]);
  await recordAudit({ actor: req.user, action: "appointment.cancelled", entityType: "appointment", entityId: appointment._id.toString() });
  return res.json({ appointment });
});

module.exports = router;
