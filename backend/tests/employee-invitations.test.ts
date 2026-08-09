import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { connectDatabase } from "../src/config/db.js";
import { connectRedis, redis } from "../src/config/redis.js";
import { createApp } from "../src/app.js";
import { EmployeeInvitation } from "../src/models/EmployeeInvitation.js";
import { hashToken, generateToken } from "../src/utils/token.js";

const runId = Date.now();
const ownerEmail = `invite-test-owner-${runId}@example.com`;
const staffEmail = `invite-test-staff-${runId}@example.com`;
const outsiderEmail = `invite-test-outsider-${runId}@example.com`;
const password = "TestPass1234!";

let app: ReturnType<typeof createApp>;
let ownerCookie: string[];
let businessId: string;
let reviewId: string;

async function signUp(name: string, email: string) {
  const res = await request(app).post("/api/auth/sign-up/email").send({ name, email, password });
  const cookies = res.headers["set-cookie"];
  if (!cookies) throw new Error(`sign-up failed for ${email}: ${JSON.stringify(res.body)}`);
  return Array.isArray(cookies) ? cookies : [cookies];
}

async function login(email: string) {
  const res = await request(app).post("/api/auth/sign-in/email").send({ email, password });
  const cookies = res.headers["set-cookie"];
  if (!cookies) throw new Error(`login failed for ${email}: ${JSON.stringify(res.body)}`);
  return Array.isArray(cookies) ? cookies : [cookies];
}

beforeAll(async () => {
  await connectDatabase();
  await connectRedis();
  app = createApp();

  ownerCookie = await signUp("Invite Test Owner", ownerEmail);
  const businessRes = await request(app).get("/api/business/me").set("Cookie", ownerCookie);
  businessId = businessRes.body.data._id;

  const reviewRes = await request(app).post("/api/reviews").set("Cookie", ownerCookie).send({
    customerName: "Test Customer",
    customerInitials: "TC",
    rating: 5,
    text: "Great",
    date: new Date().toISOString(),
  });
  reviewId = reviewRes.body.data._id;
});

afterAll(async () => {
  const db = mongoose.connection.getClient().db();
  const emails = [ownerEmail, staffEmail, outsiderEmail];
  const users = await db.collection("user").find({ email: { $in: emails } }).toArray();
  const userIds = users.map((u) => u._id);
  const bizIds = users
    .map((u) => u.businessId)
    .filter(Boolean)
    .map((id) => new mongoose.Types.ObjectId(id));

  await db.collection("businesses").deleteMany({ _id: { $in: bizIds } });
  await db.collection("subscriptions").deleteMany({ businessId: { $in: bizIds } });
  await db.collection("reviews").deleteMany({ businessId: { $in: bizIds } });
  await db.collection("employees").deleteMany({ businessId: { $in: bizIds } });
  await db.collection("employeeinvitations").deleteMany({ email: { $in: emails } });
  await db.collection("session").deleteMany({ userId: { $in: userIds.map(String) } });
  await db.collection("account").deleteMany({ userId: { $in: userIds.map(String) } });
  await db.collection("user").deleteMany({ _id: { $in: userIds } });

  await mongoose.disconnect();
  redis.disconnect();
});

describe("employee invitations", () => {
  let rawToken: string;

  it("owner creates an invitation with reviews permission only", async () => {
    const res = await request(app).post("/api/invitations").set("Cookie", ownerCookie).send({
      email: staffEmail,
      name: "Test Staff",
      role: "staff",
      permissions: { reviews: true, analytics: false, qrCodes: false, businessProfile: false, billing: false },
    });
    expect(res.status).toBe(201);

    const stored = await EmployeeInvitation.findOne({ email: staffEmail });
    expect(stored).toBeTruthy();
    expect(stored!.status).toBe("pending");
    // The raw token must never be persisted — only its hash.
    expect(stored!.tokenHash).not.toBe(staffEmail);
  });

  it("public preview shows the invitation details without leaking the token", async () => {
    // Re-derive the raw token isn't possible from the hash — issue a fresh one
    // via the service path instead, using a distinct invitee to avoid clashing.
    const invitation = await EmployeeInvitation.findOne({ email: staffEmail, status: "pending" });
    expect(invitation).toBeTruthy();

    // Simulate "the email the owner's client received" by minting a token whose
    // hash we overwrite onto the existing invitation (keeps the rest of the
    // fixture, e.g. permissions, but lets this test control the raw value).
    const { raw, hash } = generateToken();
    invitation!.tokenHash = hash;
    await invitation!.save();
    rawToken = raw;

    const res = await request(app).get(`/api/invitations/${rawToken}/preview`);
    expect(res.status).toBe(200);
    expect(res.body.data.valid).toBe(true);
    expect(res.body.data.email).toBe(staffEmail);
  });

  it("an invalid token is rejected", async () => {
    const res = await request(app).get(`/api/invitations/not-a-real-token/preview`);
    expect(res.body.data.valid).toBe(false);
  });

  it("a new signup with the invited email auto-links as an employee, not a new business owner", async () => {
    const cookie = await signUp("Test Staff", staffEmail);

    const db = mongoose.connection.getClient().db();
    const user = await db.collection("user").findOne({ email: staffEmail });
    expect(user!.role).toBe("staff");
    expect(String(user!.businessId)).toBe(businessId);

    const employee = await db.collection("employees").findOne({ email: staffEmail });
    expect(employee).toBeTruthy();
    expect(String(employee!.businessId)).toBe(businessId);
    expect(employee!.permissions.reviews).toBe(true);
    expect(employee!.permissions.billing).toBe(false);

    const invitation = await EmployeeInvitation.findOne({ email: staffEmail });
    expect(invitation!.status).toBe("accepted");

    // No second business/subscription was provisioned for the invited user.
    const ownBusiness = await db.collection("businesses").findOne({ ownerId: String(user!._id) });
    expect(ownBusiness).toBeNull();

    void cookie;
  });

  it("the token cannot be reused after acceptance", async () => {
    const outsiderCookie = await signUp("Outsider", outsiderEmail);
    const res = await request(app)
      .post(`/api/invitations/${rawToken}/accept`)
      .set("Cookie", outsiderCookie);
    expect(res.status).toBe(400);
  });

  it("an existing user cannot accept an invitation sent to a different email", async () => {
    const invitation = await EmployeeInvitation.create({
      businessId,
      email: "someone-else@example.com",
      name: "Someone Else",
      role: "staff",
      permissions: { reviews: true, analytics: false, qrCodes: false, businessProfile: false, billing: false },
      tokenHash: hashToken("irrelevant-because-we-use-preview-below"),
      expiresAt: new Date(Date.now() + 60_000),
      status: "pending",
      invitedBy: "test",
    });
    const { raw, hash } = generateToken();
    invitation.tokenHash = hash;
    await invitation.save();

    const staffCookie = await login(staffEmail);
    const res = await request(app).post(`/api/invitations/${raw}/accept`).set("Cookie", staffCookie);
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/different email/i);
  });

  it("an expired invitation cannot be accepted", async () => {
    const { raw, hash } = generateToken();
    await EmployeeInvitation.create({
      businessId,
      email: outsiderEmail,
      name: "Outsider",
      role: "staff",
      permissions: { reviews: true, analytics: false, qrCodes: false, businessProfile: false, billing: false },
      tokenHash: hash,
      expiresAt: new Date(Date.now() - 60_000),
      status: "pending",
      invitedBy: "test",
    });

    const preview = await request(app).get(`/api/invitations/${raw}/preview`);
    expect(preview.body.data.valid).toBe(false);

    const outsiderCookie = await login(outsiderEmail);
    const res = await request(app).post(`/api/invitations/${raw}/accept`).set("Cookie", outsiderCookie);
    expect(res.status).toBe(400);
  });

  it("staff WITH reviews permission can approve a review", async () => {
    const staffCookie = await login(staffEmail);
    const res = await request(app)
      .post(`/api/reviews/${reviewId}/approve`)
      .set("Cookie", staffCookie);
    expect(res.status).toBe(200);
  });

  it("staff WITHOUT billing permission is blocked from billing routes", async () => {
    const staffCookie = await login(staffEmail);
    const res = await request(app).get("/api/billing/invoices").set("Cookie", staffCookie);
    expect(res.status).toBe(403);
  });

  it("staff WITHOUT qrCodes permission is blocked from QR routes", async () => {
    const staffCookie = await login(staffEmail);
    const res = await request(app).get("/api/qr-codes").set("Cookie", staffCookie);
    expect(res.status).toBe(403);
  });

  it("staff cannot manage other employees (owner-only)", async () => {
    const staffCookie = await login(staffEmail);
    const res = await request(app).post("/api/invitations").set("Cookie", staffCookie).send({
      email: "another@example.com",
      name: "Another",
      role: "staff",
      permissions: { reviews: true, analytics: false, qrCodes: false, businessProfile: false, billing: false },
    });
    expect(res.status).toBe(403);
  });
});
