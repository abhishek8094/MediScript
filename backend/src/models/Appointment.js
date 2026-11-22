const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true, index: true },
    slot: { type: Date, required: true },
    slotKey: { type: String, unique: true, sparse: true },
    status: {
      type: String,
      enum: ["booked", "confirmed", "completed", "cancelled"],
      default: "booked",
      index: true,
    },
    cancelReason: { type: String, trim: true, maxlength: 300, default: "" },
    remindersSent: { type: [String], default: [] },
  },
  { timestamps: true }
);

appointmentSchema.index({ patient: 1, slot: -1 });
appointmentSchema.index({ doctor: 1, slot: 1 });

module.exports = mongoose.models.Appointment || mongoose.model("Appointment", appointmentSchema);
