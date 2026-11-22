const Notification = require("../models/Notification");
const { sendAppointmentEmail } = require("./mailer");

async function createNotification({
  io,
  user,
  type,
  title,
  message,
  appointment,
  email,
  emailSubject,
}) {
  const notification = await Notification.create({
    user: user._id,
    type,
    title,
    message,
    appointment: appointment?._id ?? null,
  });

  if (io) io.to(`user:${user._id}`).emit("notification:new", notification);

  if (!email) return notification;
  try {
    const delivery = await sendAppointmentEmail({ to: email, subject: emailSubject || title, text: message });
    notification.emailStatus = delivery.status;
  } catch (error) {
    notification.emailStatus = "failed";
    console.error("Appointment email delivery failed", {
      notificationId: notification._id.toString(),
      error: error.message,
    });
  }

  await notification.save();
  return notification;
}

module.exports = { createNotification };
