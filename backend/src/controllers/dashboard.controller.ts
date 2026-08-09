import type { Request, Response } from "express";
import { Types } from "mongoose";
import { Review } from "../models/Review.js";
import { Business } from "../models/Business.js";
import { QrCode } from "../models/QrCode.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { NotFoundForTenantError } from "../middleware/requireBusinessOwnership.js";
import { ok } from "../utils/apiResponse.js";

const RATING_KEYS = ["1", "2", "3", "4", "5"] as const;

export const getDashboard = asyncHandler(async (req: Request, res: Response) => {
  const businessId = req.user!.businessId!;
  const businessObjectId = new Types.ObjectId(businessId);

  const [business, totalReviews, pendingReviews, publishedReviews, ratingAgg, recentReviews, qrScanAgg] =
    await Promise.all([
      Business.findById(businessId),
      Review.countDocuments({ businessId }),
      Review.countDocuments({ businessId, status: "pending" }),
      Review.countDocuments({ businessId, status: "published" }),
      Review.aggregate([
        { $match: { businessId: businessObjectId } },
        {
          $group: {
            _id: "$rating",
            count: { $sum: 1 },
          },
        },
      ]),
      Review.find({ businessId }).sort({ date: -1 }).limit(10),
      QrCode.aggregate([
        { $match: { businessId: businessObjectId } },
        { $group: { _id: null, total: { $sum: "$scans" } } },
      ]),
    ]);

  if (!business) {
    throw new NotFoundForTenantError("Business not found");
  }

  const ratingDistribution: Record<(typeof RATING_KEYS)[number], number> = {
    "1": 0,
    "2": 0,
    "3": 0,
    "4": 0,
    "5": 0,
  };
  let ratingSum = 0;
  let ratingCount = 0;
  for (const bucket of ratingAgg as { _id: number; count: number }[]) {
    const key = String(bucket._id) as (typeof RATING_KEYS)[number];
    if (key in ratingDistribution) {
      ratingDistribution[key] = bucket.count;
    }
    ratingSum += bucket._id * bucket.count;
    ratingCount += bucket.count;
  }
  const averageRating = ratingCount > 0 ? Math.round((ratingSum / ratingCount) * 10) / 10 : 0;

  ok(res, {
    business: {
      name: business.name,
      rating: averageRating,
    },
    statistics: {
      totalReviews,
      pendingReviews,
      publishedReviews,
      averageRating,
      qrScans: qrScanAgg[0]?.total ?? 0,
    },
    recentReviews,
    ratingDistribution,
  });
});
