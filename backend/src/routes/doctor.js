const express = require("express");
const mongoose = require("mongoose");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const { authenticate, allowRoles } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { doctorUpdateSchema, appointmentStatusSchema } = require("../utils/schemas");
const { createNotification } = require("../services/notifications");
const { recordAudit } = require("../services/audit");

const router = express.Router();
router.use(authenticate, allowRoles("doctor"));

async function getOwnDoctor(req) {
  return Doctor.findOne({ user: req.user._id, isActive: true });
}

router.get("/profile", async (req, res) => {
  const doctor = await getOwnDoctor(req);
  if (!doctor) return res.status(404).json({ message: "Doctor profile not found." });
  return res.json({ doctor });
});

router.patch("/profile", validate(doctorUpdateSchema), async (req, res) => {
  const doctor = await getOwnDoctor(req);
  if (!doctor) return res.status(404).json({ message: "Doctor profile not found." });
  Object.assign(doctor, req.body);
  await doctor.save();
  await recordAudit({ actor: req.user, action: "doctor.profile_updated", entityType: "doctor", entityId: doctor._id.toString() });
  return res.json({ doctor });
});

router.get("/appointments", async (req, res) => {
  const doctor = await getOwnDoctor(req);
  if (!doctor) return res.status(404).json({ message: "Doctor profile not found." });
  const appointments = await Appointment.find({ doctor: doctor._id })
    .populate("patient", "name email phone")
    .sort({ slot: 1 });
  return res.json({ appointments });
});

router.patch("/appointments/:appointmentId/status", validate(appointmentStatusSchema), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.appointmentId)) return res.status(400).json({ message: "Invalid appointment id." });
  const doctor = await getOwnDoctor(req);
  if (!doctor) return res.status(404).json({ message: "Doctor profile not found." });
  const appointment = await Appointment.findOne({ _id: req.params.appointmentId, doctor: doctor._id })
    .populate("patient", "name email")
    .populate("doctor", "name");
  if (!appointment) return res.status(404).json({ message: "Appointment not found." });
  if (["cancelled", "completed"].includes(appointment.status)) {
    return res.status(409).json({ message: "This appointment is already closed." });
  }
  if (req.body.status === "cancelled") {
    appointment.slotKey = undefined;
    appointment.cancelReason = req.body.cancelReason || "Cancelled by doctor";
  }
  appointment.status = req.body.status;
  await appointment.save();
  const title = req.body.status === "cancelled" ? "Appointment cancelled" : "Appointment updated";
  const message = req.body.status === "cancelled"
    ? `Your appointment with ${doctor.name} on ${appointment.slot.toISOString()} was cancelled.`
    : `Your appointment with ${doctor.name} is ${req.body.status}.`;
  await createNotification({
    io: req.app.locals.io,
    user: appointment.patient,
    type: req.body.status === "cancelled" ? "appointment_cancelled" : "appointment_updated",
    title,
    message,
    appointment,
    email: appointment.patient.email,
    emailSubject: `MediScript: ${title.toLowerCase()}`,
  });
  await recordAudit({ actor: req.user, action: `appointment.${req.body.status}`, entityType: "appointment", entityId: appointment._id.toString() });
  return res.json({ appointment });
});

module.exports = router;
