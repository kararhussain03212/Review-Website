import type { Request, Response } from "express";
import { Review } from "../models/Review.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertOwnedByBusiness } from "../middleware/requireBusinessOwnership.js";
import type { CreateReviewInput, UpdateReviewInput } from "../schemas/review.schema.js";

export const listReviews = asyncHandler(async (req: Request, res: Response) => {
  const reviews = await Review.find({ businessId: req.user!.businessId }).sort({ date: -1 });
  res.json(reviews);
});

export const createReview = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as CreateReviewInput;
  const review = await Review.create({ ...body, businessId: req.user!.businessId });
  res.status(201).json(review);
});

export const updateReview = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as UpdateReviewInput;
  const review = await Review.findById(req.params.id);
  assertOwnedByBusiness(review, req.user!.businessId!);

  Object.assign(review, body);
  await review.save();
  res.json(review);
});

export const deleteReview = asyncHandler(async (req: Request, res: Response) => {
  const review = await Review.findById(req.params.id);
  assertOwnedByBusiness(review, req.user!.businessId!);

  await review.deleteOne();
  res.status(204).send();
});
