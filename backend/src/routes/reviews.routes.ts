import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import { validate } from "../middleware/validate.js";
import { createReviewSchema, updateReviewSchema } from "../schemas/review.schema.js";
import { createReview, deleteReview, listReviews, updateReview } from "../controllers/reviews.controller.js";

export const reviewsRouter = Router();

reviewsRouter.use(requireAuth, requireBusiness);

reviewsRouter.get("/", listReviews);
reviewsRouter.post("/", validate(createReviewSchema), createReview);
reviewsRouter.patch("/:id", validate(updateReviewSchema), updateReview);
reviewsRouter.delete("/:id", deleteReview);
