import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import { listNotifications, markNotificationRead } from "../controllers/notifications.controller.js";

export const notificationsRouter = Router();

notificationsRouter.use(requireAuth, requireBusiness);

notificationsRouter.get("/", listNotifications);
notificationsRouter.patch("/:id", markNotificationRead);
