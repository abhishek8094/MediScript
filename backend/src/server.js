require("dotenv").config();

const http = require("node:http");
const jwt = require("jsonwebtoken");
const cron = require("node-cron");
const { Server } = require("socket.io");
const { createApp } = require("./app");
const { connectDatabase } = require("./config/database");
const User = require("./models/User");
const Appointment = require("./models/Appointment");
const Notification = require("./models/Notification");
const { sendAppointmentEmail, isMailConfigured } = require("./services/mailer");
const { createNotification } = require("./services/notifications");

function cookieToken(header = "") {
  const pair = header.split(";").map((part) => part.trim()).find((part) => part.startsWith("token="));
  return pair ? decodeURIComponent(pair.slice("token=".length)) : null;
}

async function sendDueReminders() {
  const now = Date.now();
  const reminders = [
    { key: "24h", dueAt: now + 24 * 60 * 60 * 1000 },
    { key: "1h", dueAt: now + 60 * 60 * 1000 },
  ];
  for (const reminder of reminders) {
    const start = new Date(reminder.dueAt - 5 * 60 * 1000);
    const end = new Date(reminder.dueAt + 5 * 60 * 1000);
    const upcoming = await Appointment.find({
      status: { $in: ["booked", "confirmed"] },
      slot: { $gte: start, $lt: end },
      remindersSent: { $ne: reminder.key },
    }).populate("patient", "name email").populate("doctor", "name user");

    for (const appointment of upcoming) {
      if (!appointment.patient?.email) continue;
      const delivery = isMailConfigured()
        ? await sendAppointmentEmail({
          to: appointment.patient.email,
          subject: `MediScript appointment reminder (${reminder.key})`,
          text: `Reminder: your appointment with ${appointment.doctor.name} is scheduled for ${appointment.slot.toISOString()}.`,
        }).catch((error) => {
          console.error("Appointment reminder delivery failed", { appointmentId: appointment._id.toString(), error: error.message });
          return { status: "failed" };
        })
        : { status: "skipped" };
      appointment.remindersSent.push(reminder.key);
      await appointment.save();
      const notification = await Notification.create({
        user: appointment.patient._id,
        type: "reminder",
        title: "Appointment reminder",
        message: `Your appointment with ${appointment.doctor.name} is scheduled for ${appointment.slot.toISOString()}.`,
        appointment: appointment._id,
        emailStatus: delivery.status,
      });
      if (global.mediscriptIo) global.mediscriptIo.to(`user:${appointment.patient._id}`).emit("notification:new", notification);
    }
  }
}

async function start() {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is required");
  await connectDatabase();
  await Appointment.init();

  const app = createApp();
  const server = http.createServer(app);
  const origins = (process.env.FRONTEND_URL || "http://localhost:5173").split(",").map((origin) => origin.trim());
  const io = new Server(server, { cors: { origin: origins, credentials: true } });
  io.use((socket, next) => {
    try {
      const token = cookieToken(socket.handshake.headers.cookie);
      if (!token) return next(new Error("Authentication required"));
      socket.data.user = jwt.verify(token, process.env.JWT_SECRET);
      return next();
    } catch {
      return next(new Error("Authentication required"));
    }
  });

  io.on("connection", (socket) => socket.join(`user:${socket.data.user.sub}`));
  app.locals.io = io;
  global.mediscriptIo = io;

  const reminderTask = cron.schedule("*/5 * * * *", () => {
    sendDueReminders().catch((error) => console.error("Reminder job failed", { error: error.message }));
  });

  server.listen(Number(process.env.PORT || 5000), () => {
    console.log(`MediScript API listening on port ${process.env.PORT || 5000}`);
  });

  const shutdown = async () => {
    reminderTask.stop();
    io.close();
    server.close(async () => {
      await require("mongoose").disconnect();
      process.exit(0);
    });
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
  return { app, io, server };
}

if (require.main === module) {
  start().catch((error) => {
    console.error("Unable to start MediScript API", { error: error.message });
    process.exitCode = 1;
  });
}

module.exports = { start, sendDueReminders };
