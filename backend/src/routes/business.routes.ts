import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import { validate } from "../middleware/validate.js";
import { updateBusinessSchema } from "../schemas/business.schema.js";
import { getMyBusiness, updateMyBusiness, uploadBusinessLogo } from "../controllers/business.controller.js";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

export const businessRouter = Router();

businessRouter.use(requireAuth, requireBusiness);

businessRouter.get("/", getMyBusiness);
businessRouter.patch("/", validate(updateBusinessSchema), updateMyBusiness);
businessRouter.post("/logo", upload.single("logo"), uploadBusinessLogo);
