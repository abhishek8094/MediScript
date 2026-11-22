const Appointment = require("../models/Appointment");

function dateOnly(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function timeParts(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

async function availableSlots(doctor, dateValue) {
  if (!dateOnly(dateValue)) {
    const error = new Error("Date must use YYYY-MM-DD format.");
    error.status = 400;
    throw error;
  }
  const date = new Date(`${dateValue}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateValue) {
    const error = new Error("Please choose a valid date.");
    error.status = 400;
    throw error;
  }
  if (date.getTime() < new Date().setUTCHours(0, 0, 0, 0)) return [];

  const schedule = doctor.availability.find((item) => item.dayOfWeek === date.getUTCDay());
  if (!schedule) return [];

  const start = timeParts(schedule.startTime);
  const end = timeParts(schedule.endTime);
  const slotLength = schedule.slotMinutes || 30;
  if (end <= start) return [];

  const candidates = [];
  for (let minute = start; minute + slotLength <= end; minute += slotLength) {
    const slot = new Date(date.getTime() + minute * 60_000);
    if (slot.getTime() > Date.now()) candidates.push(slot);
  }
  if (!candidates.length) return [];

  const booked = await Appointment.find({
    doctor: doctor._id,
    slot: { $in: candidates },
    status: { $ne: "cancelled" },
  }).select("slot");
  const occupied = new Set(booked.map((appointment) => appointment.slot.toISOString()));
  return candidates
    .filter((slot) => !occupied.has(slot.toISOString()))
    .map((slot) => slot.toISOString());
}

module.exports = { availableSlots };
