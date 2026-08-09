import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import { requirePermission } from "../middleware/permission.middleware.js";
import { validate } from "../middleware/validate.js";
import { updateBusinessSchema } from "../schemas/business.schema.js";
import {
  getMyBusiness,
  getProfileStatus,
  publishBusiness,
  removeBusinessGalleryImage,
  unpublishBusiness,
  updateMyBusiness,
  uploadBusinessCover,
  uploadBusinessGalleryImage,
  uploadBusinessLogo,
} from "../controllers/business.controller.js";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

export const businessRouter = Router();

businessRouter.use(requireAuth, requireBusiness);

businessRouter.get("/", getMyBusiness);
businessRouter.get("/me", getMyBusiness);
businessRouter.get("/profile-status", getProfileStatus);
businessRouter.patch("/", requirePermission("businessProfile"), validate(updateBusinessSchema), updateMyBusiness);
businessRouter.patch(
  "/me",
  requirePermission("businessProfile"),
  validate(updateBusinessSchema),
  updateMyBusiness
);
businessRouter.post("/publish", requirePermission("businessProfile"), publishBusiness);
businessRouter.post("/unpublish", requirePermission("businessProfile"), unpublishBusiness);
businessRouter.post("/logo", requirePermission("businessProfile"), upload.single("logo"), uploadBusinessLogo);
businessRouter.post("/cover", requirePermission("businessProfile"), upload.single("cover"), uploadBusinessCover);
businessRouter.post(
  "/gallery",
  requirePermission("businessProfile"),
  upload.single("image"),
  uploadBusinessGalleryImage
);
businessRouter.delete("/gallery/:imageId", requirePermission("businessProfile"), removeBusinessGalleryImage);
