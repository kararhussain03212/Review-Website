import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import { requirePermission } from "../middleware/permission.middleware.js";
import { validate } from "../middleware/validate.js";
import { createReviewSchema, updateReviewSchema, replyReviewSchema } from "../schemas/review.schema.js";
import {
  approveReview,
  createReview,
  deleteReview,
  getReview,
  listReviews,
  rejectReview,
  replyToReview,
  updateReview,
} from "../controllers/reviews.controller.js";

export const reviewsRouter = Router();

reviewsRouter.use(requireAuth, requireBusiness, requirePermission("reviews"));

reviewsRouter.get("/", listReviews);
reviewsRouter.get("/:id", getReview);
reviewsRouter.post("/", validate(createReviewSchema), createReview);
reviewsRouter.patch("/:id", validate(updateReviewSchema), updateReview);
reviewsRouter.post("/:id/approve", approveReview);
reviewsRouter.post("/:id/reject", rejectReview);
reviewsRouter.post("/:id/reply", validate(replyReviewSchema), replyToReview);
reviewsRouter.delete("/:id", deleteReview);
