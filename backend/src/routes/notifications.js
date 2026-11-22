const express = require("express");
const mongoose = require("mongoose");
const Notification = require("../models/Notification");
const { authenticate } = require("../middleware/auth");

const router = express.Router();
router.use(authenticate);

router.get("/", async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50).lean();
  const unreadCount = await Notification.countDocuments({ user: req.user._id, readAt: null });
  return res.json({ notifications, unreadCount });
});

router.patch("/:notificationId/read", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.notificationId)) return res.status(400).json({ message: "Invalid notification id." });
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.notificationId, user: req.user._id },
    { $set: { readAt: new Date() } },
    { new: true }
  );
  if (!notification) return res.status(404).json({ message: "Notification not found." });
  return res.json({ notification });
});

router.patch("/read-all", async (req, res) => {
  await Notification.updateMany({ user: req.user._id, readAt: null }, { $set: { readAt: new Date() } });
  return res.json({ message: "All notifications marked as read." });
});

module.exports = router;
