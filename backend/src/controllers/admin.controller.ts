import type { Request, Response } from "express";
import { Business } from "../models/Business.js";
import { Review } from "../models/Review.js";
import { Subscription } from "../models/Subscription.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getRawDb } from "../config/db.js";
import { ok } from "../utils/apiResponse.js";

export const listAllBusinesses = asyncHandler(async (_req: Request, res: Response) => {
  const businesses = await Business.find().sort({ createdAt: -1 });
  ok(res, businesses);
});

export const listAllUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await getRawDb()
    .collection("user")
    .find({}, { projection: { name: 1, email: 1, role: 1, businessId: 1, createdAt: 1 } })
    .sort({ createdAt: -1 })
    .toArray();
  ok(
    res,
    users.map((u) => ({
      id: String(u._id),
      name: u.name,
      email: u.email,
      role: u.role ?? "owner",
      businessId: u.businessId ?? null,
      createdAt: u.createdAt,
    }))
  );
});

export const listAllReviews = asyncHandler(async (_req: Request, res: Response) => {
  const reviews = await Review.find().sort({ createdAt: -1 }).limit(200);
  ok(res, reviews);
});

export const listAllSubscriptions = asyncHandler(async (_req: Request, res: Response) => {
  const subscriptions = await Subscription.find().sort({ createdAt: -1 });
  ok(res, subscriptions);
});

export const getPlatformAnalytics = asyncHandler(async (_req: Request, res: Response) => {
  const [totalBusinesses, totalReviews, publishedReviews, tierBreakdown] = await Promise.all([
    Business.countDocuments(),
    Review.countDocuments(),
    Review.countDocuments({ status: "published" }),
    Subscription.aggregate([{ $group: { _id: "$tier", count: { $sum: 1 } } }]),
  ]);

  ok(res, {
    totalBusinesses,
    totalReviews,
    publishedReviews,
    subscriptionsByTier: Object.fromEntries(
      (tierBreakdown as { _id: string; count: number }[]).map((t) => [t._id, t.count])
    ),
  });
});
