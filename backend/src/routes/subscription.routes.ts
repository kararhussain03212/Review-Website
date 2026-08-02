import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import { validate } from "../middleware/validate.js";
import { updateSubscriptionSchema } from "../schemas/subscription.schema.js";
import { getMySubscription, updateMySubscription } from "../controllers/subscription.controller.js";

export const subscriptionRouter = Router();

subscriptionRouter.use(requireAuth, requireBusiness);

subscriptionRouter.get("/", getMySubscription);
subscriptionRouter.patch("/", validate(updateSubscriptionSchema), updateMySubscription);
