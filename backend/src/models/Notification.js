const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["appointment_booked", "appointment_cancelled", "appointment_updated", "reminder", "system"],
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 300 },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", default: null },
    readAt: { type: Date, default: null },
    emailStatus: { type: String, enum: ["not_requested", "sent", "skipped", "failed"], default: "not_requested" },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, createdAt: -1 });
module.exports = mongoose.models.Notification || mongoose.model("Notification", notificationSchema);
