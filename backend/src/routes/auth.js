const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const { authenticate, setAuthCookie, signToken } = require("../middleware/auth");
const { validate } = require("../middleware/validate");
const { registerSchema, loginSchema, profileSchema } = require("../utils/schemas");

const router = express.Router();

router.post("/register", validate(registerSchema), async (req, res) => {
  const email = req.body.email.toLowerCase();
  if (await User.exists({ email })) return res.status(409).json({ message: "An account with this email already exists." });

  const password = await bcrypt.hash(req.body.password, 12);
  const user = await User.create({ name: req.body.name, email, password, role: "patient" });
  const token = signToken(user._id.toString());
  setAuthCookie(res, token);
  return res.status(201).json({ user: publicUser(user) });
});

router.post("/login", validate(loginSchema), async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select("+password");
  if (!user || !user.isActive || !(await bcrypt.compare(req.body.password, user.password))) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }
  const token = signToken(user._id.toString());
  setAuthCookie(res, token);
  return res.json({ user: publicUser(user) });
});

router.post("/logout", (_req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  return res.json({ message: "Signed out." });
});

router.get("/me", authenticate, async (req, res) => {
  const doctor = req.user.role === "doctor" ? await Doctor.findOne({ user: req.user._id }) : null;
  return res.json({ user: publicUser(req.user), doctorId: doctor?._id ?? null });
});

router.patch("/profile", authenticate, validate(profileSchema), async (req, res) => {
  req.user.name = req.body.name;
  if (req.body.phone !== undefined) req.user.phone = req.body.phone;
  if (req.body.address !== undefined) req.user.address = req.body.address;
  await req.user.save();
  return res.json({ user: publicUser(req.user) });
});

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    address: user.address,
  };
}

module.exports = router;
