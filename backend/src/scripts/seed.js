require("dotenv").config();

const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { connectDatabase } = require("../config/database");
const User = require("../models/User");
const Doctor = require("../models/Doctor");

const sampleDoctors = [
  ["Dr. Richard James", "General physician", "MBBS", 4, 50, "London"],
  ["Dr. Emily Larson", "Gynecologist", "MBBS", 3, 60, "London"],
  ["Dr. Sarah Patel", "Dermatologist", "MBBS", 8, 30, "Mumbai"],
  ["Dr. Christopher Lee", "Pediatricians", "MBBS, MD", 7, 40, "Delhi"],
  ["Dr. Jennifer Garcia", "Neurologist", "MBBS, DM", 10, 50, "Bengaluru"],
  ["Dr. Andrew Williams", "Neurologist", "MBBS, DM", 6, 50, "London"],
  ["Dr. Olivia Martin", "Gastroenterologist", "MBBS, MD", 9, 70, "Pune"],
  ["Dr. Daniel Wilson", "General physician", "MBBS", 5, 35, "Mumbai"],
  ["Dr. Sophia Chen", "Dermatologist", "MBBS, MD", 11, 55, "Delhi"],
  ["Dr. Noah Thompson", "Pediatricians", "MBBS, MD", 12, 45, "Bengaluru"],
  ["Dr. Ava Rodriguez", "Gynecologist", "MBBS, MS", 8, 65, "Pune"],
  ["Dr. Ethan Walker", "Gastroenterologist", "MBBS, DM", 14, 75, "London"],
];

async function ensureUser({ name, email, password, role }) {
  const normalizedEmail = email.toLowerCase();
  let user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    user = await User.create({
      name,
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
      role,
    });
  }
  return user;
}

async function seed() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Demo seeding is disabled in production.");
  }
  await connectDatabase();

  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@mediscript.local";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";
  const doctorPassword = process.env.SEED_DOCTOR_PASSWORD || "ChangeMe123!";
  const patientPassword = process.env.SEED_PATIENT_PASSWORD || "ChangeMe123!";
  await ensureUser({ name: "MediScript Admin", email: adminEmail, password: adminPassword, role: "admin" });
  await ensureUser({ name: "Demo Patient", email: "patient@mediscript.local", password: patientPassword, role: "patient" });

  const availability = [1, 2, 3, 4, 5].map((dayOfWeek) => ({
    dayOfWeek,
    startTime: "09:00",
    endTime: "17:00",
    slotMinutes: 30,
  }));
  for (const [index, [name, speciality, degree, experienceYears, fees, city]] of sampleDoctors.entries()) {
    const email = `doctor${index + 1}@mediscript.local`;
    const user = await ensureUser({ name, email, password: doctorPassword, role: "doctor" });
    await Doctor.updateOne(
      { user: user._id },
      {
        $setOnInsert: {
          user: user._id,
          name,
          speciality,
          degree,
          experienceYears,
          fees,
          about: "Focused on patient-centred care, prevention, and clear communication.",
          address: { line1: "MediScript Health Centre", city },
          availability,
        },
      },
      { upsert: true }
    );
  }

  console.log(`Seed complete: admin ${adminEmail}, 12 demo doctors, and one demo patient.`);
  await mongoose.disconnect();
}

if (require.main === module) {
  seed().catch(async (error) => {
    console.error("Seed failed", { message: error.message });
    await mongoose.disconnect();
    process.exitCode = 1;
  });
}

module.exports = { seed };
