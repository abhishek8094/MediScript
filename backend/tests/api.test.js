const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const { createApp } = require("../src/app");
const User = require("../src/models/User");
const Doctor = require("../src/models/Doctor");
const Appointment = require("../src/models/Appointment");
const Notification = require("../src/models/Notification");
const Review = require("../src/models/Review");
const AuditLog = require("../src/models/AuditLog");

let mongo;
let app;
let patientAgent;
let doctorAgent;
let adminAgent;
let doctor;
let futureSlot;

async function signup(agent, name = "Test Patient") {
  return agent.post("/api/auth/register").send({
    name,
    email: `${name.toLowerCase().replace(/\s/g, ".")}+${Date.now()}@example.test`,
    password: "A-strong-password-123",
  });
}

beforeAll(async () => {
  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = "test-secret-with-enough-entropy";
  delete process.env.OLLAMA_BASE_URL;
  delete process.env.OLLAMA_MODEL;
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all([
    User.init(), Doctor.init(), Appointment.init(), Notification.init(), Review.init(), AuditLog.init(),
  ]);
  app = createApp();
});

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Doctor.deleteMany({}), Appointment.deleteMany({}), Notification.deleteMany({}), Review.deleteMany({}), AuditLog.deleteMany({})]);
  patientAgent = request.agent(app);
  doctorAgent = request.agent(app);
  adminAgent = request.agent(app);

  const patientResult = await signup(patientAgent);
  expect(patientResult.status).toBe(201);
  const doctorUser = await User.create({
    name: "Dr Test",
    email: `doctor-${Date.now()}@example.test`,
    password: await bcrypt.hash("Doctor-password-123", 4),
    role: "doctor",
  });
  const adminUser = await User.create({
    name: "Admin Test",
    email: `admin-${Date.now()}@example.test`,
    password: await bcrypt.hash("Admin-password-123", 4),
    role: "admin",
  });
  doctor = await Doctor.create({
    user: doctorUser._id,
    name: "Dr Test",
    speciality: "General physician",
    fees: 45,
    address: { city: "London" },
    availability: [{ dayOfWeek: 0, startTime: "09:00", endTime: "12:00", slotMinutes: 30 }],
  });
  doctorAgent = request.agent(app);
  adminAgent = request.agent(app);
  await doctorAgent.post("/api/auth/login").send({ email: doctorUser.email, password: "Doctor-password-123" });
  await adminAgent.post("/api/auth/login").send({ email: adminUser.email, password: "Admin-password-123" });
  const date = new Date(Date.now() + 8 * 24 * 60 * 60 * 1000);
  date.setUTCHours(9, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + ((7 - date.getUTCDay()) % 7));
  futureSlot = date.toISOString();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe("authentication and roles", () => {
  test("rejects weak passwords and accepts a patient signup", async () => {
    const invalid = await request(app).post("/api/auth/register").send({
      name: "New Patient",
      email: "new@example.test",
      password: "short",
    });
    expect(invalid.status).toBe(400);

    const agent = request.agent(app);
    const created = await signup(agent, "New Patient");
    expect(created.status).toBe(201);
    expect(created.body.user.role).toBe("patient");
    expect(created.headers["set-cookie"][0]).toContain("HttpOnly");
    expect((await agent.get("/api/auth/me")).body.user.email).toContain("@example.test");
  });

  test("blocks unauthenticated access and denies cross-role booking", async () => {
    expect((await request(app).get("/api/appointments/me")).status).toBe(401);
    expect((await doctorAgent.post("/api/appointments").send({ doctorId: doctor._id, slot: futureSlot })).status).toBe(403);
    expect((await adminAgent.get("/api/doctor/appointments")).status).toBe(403);
  });
});

describe("doctor discovery and appointment booking", () => {
  test("filters doctors and rejects duplicate bookings, then releases a cancelled slot", async () => {
    const list = await request(app).get("/api/doctors?speciality=general&city=London");
    expect(list.status).toBe(200);
    expect(list.body.doctors).toHaveLength(1);

    const booking = await patientAgent.post("/api/appointments").send({ doctorId: doctor._id.toString(), slot: futureSlot });
    expect(booking.status).toBe(201);
    expect(await Notification.countDocuments()).toBe(2);
    const duplicate = await patientAgent.post("/api/appointments").send({ doctorId: doctor._id.toString(), slot: futureSlot });
    expect(duplicate.status).toBe(409);

    const cancelled = await patientAgent.patch(`/api/appointments/${booking.body.appointment._id}/cancel`).send({});
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.appointment.status).toBe("cancelled");
    const rebooked = await patientAgent.post("/api/appointments").send({ doctorId: doctor._id.toString(), slot: futureSlot });
    expect(rebooked.status).toBe(201);
  });

  test("returns available slots only for valid future UTC dates", async () => {
    const date = futureSlot.slice(0, 10);
    const response = await request(app).get(`/api/doctors/${doctor._id}/slots?date=${date}`);
    expect(response.status).toBe(200);
    expect(response.body.timezone).toBe("UTC");
    expect(response.body.slots).toContain(futureSlot);
    expect((await request(app).get(`/api/doctors/${doctor._id}/slots?date=not-a-date`)).status).toBe(400);
  });
});

describe("admin and AI boundaries", () => {
  test("serves analytics to admins and rejects patient access", async () => {
    expect((await adminAgent.get("/api/admin/analytics")).status).toBe(200);
    expect((await patientAgent.get("/api/admin/analytics")).status).toBe(403);
  });

  test("returns an explicit unavailable response when local AI is not configured", async () => {
    const response = await patientAgent.post("/api/ai/chat").send({ message: "What is general health education?" });
    expect(response.status).toBe(503);
    expect(response.body.message).toMatch(/not configured/i);
  });
});
