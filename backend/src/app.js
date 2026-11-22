const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/auth");
const doctorRoutes = require("./routes/doctors");
const appointmentRoutes = require("./routes/appointments");
const notificationRoutes = require("./routes/notifications");
const aiRoutes = require("./routes/ai");
const doctorPortalRoutes = require("./routes/doctor");
const adminRoutes = require("./routes/admin");

function createApp() {
  const app = express();
  const origins = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",").map((origin) => origin.trim()).filter(Boolean);

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({
    origin(origin, callback) {
      if (!origin || origins.includes(origin)) return callback(null, true);
      return callback(new Error("Origin is not allowed by CORS"));
    },
    credentials: true,
  }));
  app.use(express.json({ limit: "20kb" }));
  app.use(cookieParser());
  app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));

  app.get("/api/health", (_req, res) => {
    const mongoose = require("mongoose");
    const ready = mongoose.connection.readyState === 1;
    return res.status(ready ? 200 : 503).json({ status: ready ? "ok" : "not_ready", database: ready ? "connected" : "disconnected" });
  });
  app.use("/api/auth", authRoutes);
  app.use("/api/doctors", doctorRoutes);
  app.use("/api/appointments", appointmentRoutes);
  app.use("/api/notifications", notificationRoutes);
  app.use("/api/ai", aiRoutes);
  app.use("/api/doctor", doctorPortalRoutes);
  app.use("/api/admin", adminRoutes);

  app.use((_req, res) => res.status(404).json({ message: "Endpoint not found." }));
  app.use((error, _req, res, _next) => {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Submitted information is invalid." });
    }
    if (error.name === "CastError") return res.status(400).json({ message: "A submitted identifier is invalid." });
    if (error.message === "Origin is not allowed by CORS") return res.status(403).json({ message: error.message });
    console.error("API request failed", { name: error.name, message: error.message });
    return res.status(error.status || 500).json({
      message: error.status ? error.message : "The server could not complete this request.",
    });
  });
  return app;
}

module.exports = { createApp };
