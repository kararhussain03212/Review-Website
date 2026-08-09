import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { connectDatabase } from "../src/config/db.js";
import { connectRedis, redis } from "../src/config/redis.js";
import { createApp } from "../src/app.js";
import { Business } from "../src/models/Business.js";

/**
 * Integration tests against a real Mongo/Redis connection (same .env as
 * `npm run dev`) — no mocking of the tenant-scoping logic itself, since that's
 * exactly what's under test. Everything created here is deleted in afterAll.
 */

const runId = Date.now();
const emailA = `tenant-test-a-${runId}@example.com`;
const emailB = `tenant-test-b-${runId}@example.com`;
const password = "TestPass1234!";

let app: ReturnType<typeof createApp>;
let cookieA: string[];
let cookieB: string[];
let businessAId: string;
let businessASlug: string;
let reviewAId: string;

async function signUp(name: string, email: string) {
  const res = await request(app)
    .post("/api/auth/sign-up/email")
    .send({ name, email, password });
  const cookies = res.headers["set-cookie"];
  if (!cookies) throw new Error(`sign-up failed for ${email}: ${JSON.stringify(res.body)}`);
  return Array.isArray(cookies) ? cookies : [cookies];
}

beforeAll(async () => {
  await connectDatabase();
  await connectRedis();
  app = createApp();

  cookieA = await signUp("Tenant Test Owner A", emailA);
  cookieB = await signUp("Tenant Test Owner B", emailB);

  const businessARes = await request(app).get("/api/business/me").set("Cookie", cookieA);
  businessAId = businessARes.body.data._id;
  businessASlug = businessARes.body.data.slug;

  const reviewRes = await request(app).post("/api/reviews").set("Cookie", cookieA).send({
    customerName: "Alice",
    customerInitials: "AL",
    rating: 5,
    text: "Great service",
    date: new Date().toISOString(),
  });
  reviewAId = reviewRes.body.data._id;
});

afterAll(async () => {
  const db = mongoose.connection.getClient().db();
  const users = await db
    .collection("user")
    .find({ email: { $in: [emailA, emailB] } })
    .toArray();
  const userIds = users.map((u) => u._id);
  const bizIds = users
    .map((u) => u.businessId)
    .filter(Boolean)
    .map((id) => new mongoose.Types.ObjectId(id));

  await db.collection("businesses").deleteMany({ _id: { $in: bizIds } });
  await db.collection("subscriptions").deleteMany({ businessId: { $in: bizIds } });
  await db.collection("reviews").deleteMany({ businessId: { $in: bizIds } });
  await db.collection("session").deleteMany({ userId: { $in: userIds.map(String) } });
  await db.collection("account").deleteMany({ userId: { $in: userIds.map(String) } });
  await db.collection("user").deleteMany({ _id: { $in: userIds } });

  await mongoose.disconnect();
  redis.disconnect();
});

describe("cross-tenant isolation", () => {
  it("Test 1: User B requesting User A's review by id gets 403/404, not the data", async () => {
    const res = await request(app).get(`/api/reviews/${reviewAId}`).set("Cookie", cookieB);
    expect([403, 404]).toContain(res.status);
    expect(res.body.success).toBe(false);
  });

  it("Test 2: User B's business data is never User A's", async () => {
    const resB = await request(app).get("/api/business/me").set("Cookie", cookieB);
    expect(resB.status).toBe(200);
    expect(resB.body.data._id).not.toBe(businessAId);
  });

  it("Test 3: User B cannot modify (approve) User A's review", async () => {
    const res = await request(app).post(`/api/reviews/${reviewAId}/approve`).set("Cookie", cookieB);
    expect([403, 404]).toContain(res.status);

    const stillPending = await request(app).get(`/api/reviews/${reviewAId}`).set("Cookie", cookieA);
    expect(stillPending.body.data.status).toBe("pending");
  });

  it("Test 4: a client-supplied businessId is ignored server-side", async () => {
    const listRes = await request(app)
      .get(`/api/reviews?businessId=${businessAId}`)
      .set("Cookie", cookieB);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toEqual([]);

    const createRes = await request(app).post("/api/reviews").set("Cookie", cookieB).send({
      customerName: "Injected",
      customerInitials: "IJ",
      rating: 1,
      text: "should not attach to business A",
      date: new Date().toISOString(),
      businessId: businessAId,
    });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.businessId).not.toBe(businessAId);
  });

  it("an unauthenticated request is rejected", async () => {
    const res = await request(app).get("/api/reviews");
    expect(res.status).toBe(401);
  });

  it("admin routes reject a regular business owner", async () => {
    const res = await request(app).get("/api/admin/businesses").set("Cookie", cookieA);
    expect(res.status).toBe(403);
  });

  it("a draft business is not publicly visible", async () => {
    const res = await request(app).get(`/api/public/businesses/${businessASlug}`);
    expect(res.status).toBe(404);
  });

  it("publishing is blocked until required profile fields are complete", async () => {
    const res = await request(app).post("/api/business/publish").set("Cookie", cookieA);
    expect(res.status).toBe(422);
    expect(res.body.data ?? res.body.details ?? res.body).toBeTruthy();
  });

  it("owner A completes and publishes their business; owner B's stays draft", async () => {
    await request(app).patch("/api/business/me").set("Cookie", cookieA).send({
      description: "A lovely test business.",
      address: "1 Test Street",
      city: "Testville",
      phone: "555-0100",
    });
    // Logo upload requires multipart file handling — set directly for this test.
    await Business.updateOne({ _id: businessAId }, { logoUrl: "https://example.com/logo.png" });

    const publishRes = await request(app).post("/api/business/publish").set("Cookie", cookieA);
    expect(publishRes.status).toBe(200);
    expect(publishRes.body.data.status).toBe("published");

    const publicRes = await request(app).get(`/api/public/businesses/${businessASlug}`);
    expect(publicRes.status).toBe(200);
    expect(publicRes.body.data.ownerId).toBeUndefined();
    expect(publicRes.body.data._id).toBeUndefined();
    expect(publicRes.body.data.subscription).toBeUndefined();
  });

  it("the public reviews list never shows pending reviews", async () => {
    const res = await request(app).get(`/api/public/businesses/${businessASlug}/reviews`);
    expect(res.status).toBe(200);
    expect(res.body.data.reviews).toEqual([]);
  });

  it("QR-only flow: a customer review resolves businessId from the token, not the client", async () => {
    const qrRes = await request(app).post("/api/qr-codes").set("Cookie", cookieA).send({ name: "Front desk" });
    expect(qrRes.status).toBe(201);
    const token = qrRes.body.data.slug;

    const infoRes = await request(app).get(`/api/public/qr/${token}`);
    expect(infoRes.status).toBe(200);
    expect(infoRes.body.data.businessSlug).toBe(businessASlug);

    const submitRes = await request(app)
      .post(`/api/public/qr/${token}/reviews`)
      .send({ customerName: "Public Customer", customerInitials: "PC", rating: 4, text: "Nice!" });
    expect(submitRes.status).toBe(201);
    expect(submitRes.body.data.status).toBe("pending");

    const dashboardA = await request(app).get("/api/dashboard").set("Cookie", cookieA);
    expect(dashboardA.body.data.statistics.totalReviews).toBeGreaterThanOrEqual(2);
  });

  it("an invalid QR token is rejected, never falls back to trusting a client businessId", async () => {
    const res = await request(app)
      .post("/api/public/qr/not-a-real-token/reviews")
      .send({ customerName: "X", customerInitials: "X", rating: 5, text: "hi", businessId: businessAId });
    expect(res.status).toBe(404);
  });

  it("unpublishing removes the business from the public API", async () => {
    const res = await request(app).post("/api/business/unpublish").set("Cookie", cookieA);
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("unpublished");

    const publicRes = await request(app).get(`/api/public/businesses/${businessASlug}`);
    expect(publicRes.status).toBe(404);
  });
});
