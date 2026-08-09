import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import { requirePermission } from "../middleware/permission.middleware.js";
import { listAnalytics } from "../controllers/analytics.controller.js";

export const analyticsRouter = Router();

analyticsRouter.use(requireAuth, requireBusiness, requirePermission("analytics"));

analyticsRouter.get("/", listAnalytics);
