const mongoose = require("mongoose");

const availabilitySchema = new mongoose.Schema(
  {
    dayOfWeek: { type: Number, min: 0, max: 6, required: true },
    startTime: { type: String, match: /^\d{2}:\d{2}$/, required: true },
    endTime: { type: String, match: /^\d{2}:\d{2}$/, required: true },
    slotMinutes: { type: Number, min: 15, max: 120, default: 30 },
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    speciality: { type: String, required: true, trim: true, maxlength: 80, index: true },
    degree: { type: String, trim: true, maxlength: 100, default: "MBBS" },
    experienceYears: { type: Number, min: 0, max: 80, default: 0 },
    about: { type: String, trim: true, maxlength: 2000, default: "" },
    fees: { type: Number, min: 0, max: 100000, default: 0 },
    address: {
      line1: { type: String, trim: true, maxlength: 200, default: "" },
      line2: { type: String, trim: true, maxlength: 200, default: "" },
      city: { type: String, trim: true, maxlength: 100, default: "" },
    },
    imageUrl: { type: String, trim: true, default: "" },
    availability: { type: [availabilitySchema], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

doctorSchema.index({ speciality: 1, isActive: 1 });
module.exports = mongoose.models.Doctor || mongoose.model("Doctor", doctorSchema);
