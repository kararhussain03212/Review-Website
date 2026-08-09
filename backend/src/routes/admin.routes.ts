import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireRole } from "../middleware/role.middleware.js";
import {
  getPlatformAnalytics,
  listAllBusinesses,
  listAllReviews,
  listAllSubscriptions,
  listAllUsers,
} from "../controllers/admin.controller.js";

export const adminRouter = Router();

// No requireBusiness here — a platform admin isn't scoped to any single tenant.
adminRouter.use(requireAuth, requireRole("admin"));

adminRouter.get("/businesses", listAllBusinesses);
adminRouter.get("/users", listAllUsers);
adminRouter.get("/reviews", listAllReviews);
adminRouter.get("/subscriptions", listAllSubscriptions);
adminRouter.get("/analytics", getPlatformAnalytics);
