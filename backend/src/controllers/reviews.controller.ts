import type { Request, Response } from "express";
import { Review } from "../models/Review.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertOwnedByBusiness } from "../middleware/requireBusinessOwnership.js";
import { ok } from "../utils/apiResponse.js";
import { logActivity } from "../services/activity.service.js";
import type { CreateReviewInput, UpdateReviewInput, ReplyReviewInput } from "../schemas/review.schema.js";

export const listReviews = asyncHandler(async (req: Request, res: Response) => {
  const reviews = await Review.find({ businessId: req.user!.businessId }).sort({ date: -1 });
  ok(res, reviews);
});

export const getReview = asyncHandler(async (req: Request, res: Response) => {
  const review = await Review.findOne({ _id: req.params.id, businessId: req.user!.businessId });
  assertOwnedByBusiness(review, req.user!.businessId!);
  ok(res, review);
});

export const createReview = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as CreateReviewInput;
  const review = await Review.create({ ...body, businessId: req.user!.businessId });
  await logActivity(
    req.user!.businessId!,
    "review_received",
    `New review received from ${review.customerName}`
  );
  ok(res, review, 201);
});

export const updateReview = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as UpdateReviewInput;
  const review = await Review.findOne({ _id: req.params.id, businessId: req.user!.businessId });
  assertOwnedByBusiness(review, req.user!.businessId!);

  Object.assign(review, body);
  await review.save();
  ok(res, review);
});

export const approveReview = asyncHandler(async (req: Request, res: Response) => {
  const review = await Review.findOneAndUpdate(
    { _id: req.params.id, businessId: req.user!.businessId },
    { status: "published" },
    { new: true }
  );
  assertOwnedByBusiness(review, req.user!.businessId!);
  await logActivity(
    req.user!.businessId!,
    "review_approved",
    `Review published by ${req.user!.name}`
  );
  ok(res, review);
});

export const rejectReview = asyncHandler(async (req: Request, res: Response) => {
  const review = await Review.findOneAndUpdate(
    { _id: req.params.id, businessId: req.user!.businessId },
    { status: "rejected" },
    { new: true }
  );
  assertOwnedByBusiness(review, req.user!.businessId!);
  await logActivity(req.user!.businessId!, "review_rejected", `Review rejected by ${req.user!.name}`);
  ok(res, review);
});

export const replyToReview = asyncHandler(async (req: Request, res: Response) => {
  const { reply } = req.body as ReplyReviewInput;
  const review = await Review.findOneAndUpdate(
    { _id: req.params.id, businessId: req.user!.businessId },
    { reply },
    { new: true }
  );
  assertOwnedByBusiness(review, req.user!.businessId!);
  ok(res, review);
});

export const deleteReview = asyncHandler(async (req: Request, res: Response) => {
  const review = await Review.findOne({ _id: req.params.id, businessId: req.user!.businessId });
  assertOwnedByBusiness(review, req.user!.businessId!);

  await review.deleteOne();
  res.status(204).send();
});
