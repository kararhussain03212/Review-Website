import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import { validate } from "../middleware/validate.js";
import { createQrLocationSchema } from "../schemas/qr.schema.js";
import {
  createQrCode,
  createQrLocation,
  listQrCodes,
  listQrLocations,
} from "../controllers/qr.controller.js";

export const qrRouter = Router();

qrRouter.use(requireAuth, requireBusiness);

qrRouter.get("/", listQrCodes);
qrRouter.post("/", createQrCode);
qrRouter.get("/locations", listQrLocations);
qrRouter.post("/locations", validate(createQrLocationSchema), createQrLocation);
