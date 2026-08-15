import type { Request, Response } from "express";
import type { PipelineStage } from "mongoose";
import { Business } from "../models/Business.js";
import { Review } from "../models/Review.js";
import { QrCode } from "../models/QrCode.js";
import { QrScan } from "../models/QrScan.js";
import { cloudinary } from "../config/cloudinary.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { fail, ok } from "../utils/apiResponse.js";
import type {
  SubmitQrReviewInput,
  listPublicBusinessesQuerySchema,
  listPublicReviewsQuerySchema,
} from "../schemas/public.schema.js";
import type { z } from "zod";

function uploadToCloudinary(buffer: Buffer, folder: string): Promise<{ secure_url: string; public_id: string }> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: "image" }, (err, result) => {
      if (err || !result) return reject(err ?? new Error("Cloudinary upload failed"));
      resolve(result);
    });
    stream.end(buffer);
  });
}

const SORT_STAGES: Record<string, Record<string, 1 | -1>> = {
  rating: { rating: -1 },
  reviews: { reviewCount: -1 },
  newest: { createdAt: -1 },
  az: { name: 1 },
};

/**
 * Every public-facing business response is hand-picked fields computed from
 * an aggregation — never the raw Mongoose document — so ownerId, internal
 * subscription/employee data, pending reviews, etc. can never leak. See
 * spec section 45 ("Public vs Private Data").
 */
const RATING_LOOKUP_STAGES: PipelineStage[] = [
  {
    $lookup: {
      from: "reviews",
      let: { businessId: "$_id" },
      pipeline: [
        { $match: { $expr: { $and: [{ $eq: ["$businessId", "$$businessId"] }, { $eq: ["$status", "published"] }] } } },
        { $group: { _id: null, rating: { $avg: "$rating" }, reviewCount: { $sum: 1 } } },
      ],
      as: "ratingInfo",
    },
  },
  {
    $addFields: {
      rating: {
        $round: [{ $ifNull: [{ $arrayElemAt: ["$ratingInfo.rating", 0] }, 0] }, 1],
      },
      reviewCount: { $ifNull: [{ $arrayElemAt: ["$ratingInfo.reviewCount", 0] }, 0] },
    },
  },
];

const CARD_PROJECTION = {
  _id: 0,
  name: 1,
  slug: 1,
  category: 1,
  description: 1,
  city: 1,
  area: 1,
  logoUrl: 1,
  coverImageUrl: 1,
  rating: 1,
  reviewCount: 1,
};

export const listPublicBusinesses = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as z.infer<typeof listPublicBusinessesQuerySchema>;
  const match: Record<string, unknown> = { status: "published" };

  if (query.category) match.category = query.category;
  if (query.city) match.city = { $regex: query.city, $options: "i" };
  if (query.q) {
    match.$or = [
      { name: { $regex: query.q, $options: "i" } },
      { category: { $regex: query.q, $options: "i" } },
      { city: { $regex: query.q, $options: "i" } },
      { area: { $regex: query.q, $options: "i" } },
    ];
  }

  const sortStage = SORT_STAGES[query.sort ?? "rating"];
  const skip = (query.page - 1) * query.limit;

  const pipeline: PipelineStage[] = [
    { $match: match },
    ...RATING_LOOKUP_STAGES,
    ...(query.rating ? [{ $match: { rating: { $gte: query.rating } } } as PipelineStage] : []),
    { $sort: sortStage },
    {
      $facet: {
        data: [{ $skip: skip }, { $limit: query.limit }, { $project: CARD_PROJECTION }],
        total: [{ $count: "count" }],
      },
    },
  ];

  const [result] = await Business.aggregate(pipeline);
  const total = result?.total?.[0]?.count ?? 0;

  ok(res, {
    businesses: result?.data ?? [],
    pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) },
  });
});

export const getPublicBusinessBySlug = asyncHandler(async (req: Request, res: Response) => {
  const [business] = await Business.aggregate([
    { $match: { slug: req.params.slug, status: "published" } },
    ...RATING_LOOKUP_STAGES,
    {
      $project: {
        _id: 0,
        name: 1,
        slug: 1,
        category: 1,
        description: 1,
        address: 1,
        city: 1,
        country: 1,
        state: 1,
        area: 1,
        postalCode: 1,
        location: 1,
        phone: 1,
        email: 1,
        website: 1,
        whatsapp: 1,
        social: 1,
        hours: 1,
        openingHours: 1,
        logoUrl: 1,
        coverImageUrl: 1,
        gallery: 1,
        rating: 1,
        reviewCount: 1,
      },
    },
  ]);

  if (!business) {
    return fail(res, "This business profile is currently unavailable.", 404);
  }

  return ok(res, business);
});

export const getPublicBusinessReviews = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as z.infer<typeof listPublicReviewsQuerySchema>;
  const business = await Business.findOne({ slug: req.params.slug, status: "published" }).select("_id");
  if (!business) {
    return fail(res, "This business profile is currently unavailable.", 404);
  }

  const filter: Record<string, unknown> = { businessId: business._id, status: "published" };
  if (query.rating) filter.rating = query.rating;

  const sort: Record<string, 1 | -1> =
    query.sort === "oldest"
      ? { createdAt: 1 }
      : query.sort === "highest"
        ? { rating: -1 }
        : query.sort === "lowest"
          ? { rating: 1 }
          : { createdAt: -1 };

  const skip = (query.page - 1) * query.limit;
  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .select("customerName customerInitials rating text date reply imageUrl createdAt")
      .sort(sort)
      .skip(skip)
      .limit(query.limit),
    Review.countDocuments(filter),
  ]);

  return ok(res, {
    reviews,
    pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) },
  });
});

export const getQrReviewInfo = asyncHandler(async (req: Request, res: Response) => {
  const qrCode = await QrCode.findOne({ slug: req.params.token, active: true });
  if (!qrCode) {
    return fail(res, "This review link is invalid or expired.", 404);
  }

  const business = await Business.findById(qrCode.businessId).select("name slug status");
  if (!business || business.status !== "published") {
    return fail(res, "This review link is no longer available.", 404);
  }

  // Fire-and-forget: a missed analytics row should never block the customer.
  QrCode.updateOne({ _id: qrCode._id }, { $inc: { scans: 1 } }).exec();
  QrScan.create({ businessId: qrCode.businessId, qrCodeId: qrCode._id }).catch(() => {});

  return ok(res, { businessName: business.name, businessSlug: business.slug });
});

export const submitQrReview = asyncHandler(async (req: Request, res: Response) => {
  const qrCode = await QrCode.findOne({ slug: req.params.token, active: true });
  if (!qrCode) {
    return fail(res, "This review link is invalid or expired.", 404);
  }

  const business = await Business.findById(qrCode.businessId).select("status");
  if (!business || business.status !== "published") {
    return fail(res, "This review link is no longer available.", 404);
  }

  const body = req.body as SubmitQrReviewInput;

  let imageUrl: string | undefined;
  let imagePublicId: string | undefined;
  if (req.file) {
    const uploadResult = await uploadToCloudinary(req.file.buffer, "reviewhub/review-images");
    imageUrl = uploadResult.secure_url;
    imagePublicId = uploadResult.public_id;
  }

  const review = await Review.create({
    customerName: body.customerName,
    customerInitials: body.customerInitials,
    rating: body.rating,
    text: body.text,
    location: body.location,
    imageUrl,
    imagePublicId,
    date: new Date().toISOString(),
    // Only 1-star reviews are held for moderation — they're the ones most
    // likely to be abusive or a fake/retaliatory post rather than genuine
    // feedback. Everything else publishes immediately.
    status: body.rating === 1 ? "pending" : "published",
    // businessId is resolved from the QR token above — never accepted from the client.
    businessId: qrCode.businessId,
  });

  return ok(res, { id: review._id, status: review.status }, 201);
});
