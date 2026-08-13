import { Router } from "express";
import multer from "multer";
import { validate } from "../middleware/validate.js";
import {
  listPublicBusinessesQuerySchema,
  listPublicReviewsQuerySchema,
  submitQrReviewSchema,
} from "../schemas/public.schema.js";
import {
  getPublicBusinessBySlug,
  getPublicBusinessReviews,
  getQrReviewInfo,
  listPublicBusinesses,
  submitQrReview,
} from "../controllers/public.controller.js";

/** No requireAuth here on purpose — these are the anonymous customer-facing endpoints. */
export const publicRouter = Router();

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

publicRouter.get("/businesses", validate(listPublicBusinessesQuerySchema, "query"), listPublicBusinesses);
publicRouter.get("/businesses/:slug", getPublicBusinessBySlug);
publicRouter.get(
  "/businesses/:slug/reviews",
  validate(listPublicReviewsQuerySchema, "query"),
  getPublicBusinessReviews
);

// QR-only review entry point — the only place a customer can submit a review.
// The token (QrCode.slug) resolves the business server-side; it is never
// accepted as a client-supplied businessId.
publicRouter.get("/qr/:token", getQrReviewInfo);
publicRouter.post(
  "/qr/:token/reviews",
  upload.single("image"),
  validate(submitQrReviewSchema),
  submitQrReview
);
