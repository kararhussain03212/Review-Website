import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import { listActivity } from "../controllers/activity.controller.js";

export const activityRouter = Router();

activityRouter.use(requireAuth, requireBusiness);

activityRouter.get("/", listActivity);
