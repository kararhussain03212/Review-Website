import type { Request, Response } from "express";
import { Types } from "mongoose";
import { Analytics } from "../models/Analytics.js";
import { Review } from "../models/Review.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ok } from "../utils/apiResponse.js";

const RANGE_DAYS: Record<string, number> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
  "12m": 365,
};

export const listAnalytics = asyncHandler(async (req: Request, res: Response) => {
  const range = typeof req.query.range === "string" && req.query.range in RANGE_DAYS ? req.query.range : "30d";
  const days = RANGE_DAYS[range];

  const to = new Date();
  to.setUTCHours(0, 0, 0, 0);
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - days);

  const businessId = req.user!.businessId!;
  const businessObjectId = new Types.ObjectId(businessId);

  const [rows, totalReviews, ratingAgg, qrScanTotal] = await Promise.all([
    Analytics.find({ businessId, date: { $gte: from, $lt: to } }).sort({ date: 1 }),
    Review.countDocuments({ businessId, createdAt: { $gte: from } }),
    Review.aggregate([
      { $match: { businessId: businessObjectId, status: "published" } },
      { $group: { _id: "$rating", count: { $sum: 1 } } },
    ]),
    Analytics.aggregate([
      { $match: { businessId: businessObjectId, date: { $gte: from, $lt: to } } },
      { $group: { _id: null, total: { $sum: "$qrScans" } } },
    ]),
  ]);

  const ratingDistribution: Record<"1" | "2" | "3" | "4" | "5", number> = {
    "1": 0,
    "2": 0,
    "3": 0,
    "4": 0,
    "5": 0,
  };
  let ratingSum = 0;
  let ratingCount = 0;
  for (const bucket of ratingAgg as { _id: number; count: number }[]) {
    const key = String(bucket._id) as keyof typeof ratingDistribution;
    if (key in ratingDistribution) ratingDistribution[key] = bucket.count;
    ratingSum += bucket._id * bucket.count;
    ratingCount += bucket.count;
  }
  const averageRating = ratingCount > 0 ? Math.round((ratingSum / ratingCount) * 10) / 10 : 0;

  ok(res, {
    summary: {
      totalReviews,
      averageRating,
      qrScans: qrScanTotal[0]?.total ?? 0,
    },
    reviewsOverTime: rows.map((r) => ({
      date: r.date,
      reviewsReceived: r.reviewsReceived,
      reviewsPublished: r.reviewsPublished,
    })),
    qrScansOverTime: rows.map((r) => ({ date: r.date, qrScans: r.qrScans })),
    ratingDistribution,
  });
});
