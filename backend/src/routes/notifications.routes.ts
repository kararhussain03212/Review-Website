import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import {
  deleteNotification,
  getUnreadCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../controllers/notifications.controller.js";

export const notificationsRouter = Router();

notificationsRouter.use(requireAuth, requireBusiness);

notificationsRouter.get("/", listNotifications);
notificationsRouter.get("/unread-count", getUnreadCount);
notificationsRouter.patch("/read-all", markAllNotificationsRead);
notificationsRouter.patch("/:id/read", markNotificationRead);
notificationsRouter.delete("/:id", deleteNotification);
