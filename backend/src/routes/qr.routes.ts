import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import { requirePermission } from "../middleware/permission.middleware.js";
import { validate } from "../middleware/validate.js";
import { createQrLocationSchema, createQrCodeSchema, updateQrCodeSchema } from "../schemas/qr.schema.js";
import {
  createQrCode,
  createQrLocation,
  deleteQrCode,
  getScanTrend,
  listQrCodes,
  listQrLocations,
  updateQrCode,
} from "../controllers/qr.controller.js";

export const qrRouter = Router();

qrRouter.use(requireAuth, requireBusiness, requirePermission("qrCodes"));

qrRouter.get("/", listQrCodes);
qrRouter.post("/", validate(createQrCodeSchema), createQrCode);
qrRouter.patch("/:id", validate(updateQrCodeSchema), updateQrCode);
qrRouter.delete("/:id", deleteQrCode);
qrRouter.get("/scans/trend", getScanTrend);
qrRouter.get("/locations", listQrLocations);
qrRouter.post("/locations", validate(createQrLocationSchema), createQrLocation);
