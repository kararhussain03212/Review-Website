import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import { requireRole } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.js";
import { updateSubscriptionSchema } from "../schemas/subscription.schema.js";
import { cancelSubscription, checkout, getMySubscription, getPlans } from "../controllers/subscription.controller.js";

export const subscriptionRouter = Router();

subscriptionRouter.use(requireAuth, requireBusiness);

subscriptionRouter.get("/", getMySubscription);
subscriptionRouter.get("/plans", getPlans);
subscriptionRouter.post("/checkout", requireRole("owner"), validate(updateSubscriptionSchema), checkout);
subscriptionRouter.post("/cancel", requireRole("owner"), cancelSubscription);
