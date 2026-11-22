const { z } = require("zod");

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30).optional(),
  address: z.string().trim().max(300).optional(),
});

const appointmentSchema = z.object({
  doctorId: z.string().regex(/^[a-f\d]{24}$/i),
  slot: z.string().datetime({ offset: true }),
});

const doctorUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  speciality: z.string().trim().min(2).max(80).optional(),
  degree: z.string().trim().max(100).optional(),
  experienceYears: z.number().int().min(0).max(80).optional(),
  about: z.string().trim().max(2000).optional(),
  fees: z.number().min(0).max(100000).optional(),
  address: z.object({
    line1: z.string().trim().max(200).optional(),
    line2: z.string().trim().max(200).optional(),
    city: z.string().trim().max(100).optional(),
  }).optional(),
  availability: z.array(z.object({
    dayOfWeek: z.number().int().min(0).max(6),
    startTime: z.string().regex(/^\d{2}:\d{2}$/),
    endTime: z.string().regex(/^\d{2}:\d{2}$/),
    slotMinutes: z.number().int().min(15).max(120).default(30),
  })).max(7).optional(),
});

const appointmentStatusSchema = z.object({
  status: z.enum(["confirmed", "completed", "cancelled"]),
  cancelReason: z.string().trim().max(300).optional(),
});

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional().default(""),
});

const aiSchema = z.object({
  message: z.string().trim().min(2).max(2000),
});

module.exports = {
  registerSchema,
  loginSchema,
  profileSchema,
  appointmentSchema,
  doctorUpdateSchema,
  appointmentStatusSchema,
  reviewSchema,
  aiSchema,
};
