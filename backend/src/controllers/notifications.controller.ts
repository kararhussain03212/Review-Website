import type { Request, Response } from "express";
import { Notification } from "../models/Notification.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertOwnedByBusiness } from "../middleware/requireBusinessOwnership.js";

export const listNotifications = asyncHandler(async (req: Request, res: Response) => {
  const notifications = await Notification.find({ businessId: req.user!.businessId }).sort({
    timestamp: -1,
  });
  res.json(notifications);
});

export const markNotificationRead = asyncHandler(async (req: Request, res: Response) => {
  const notification = await Notification.findById(req.params.id);
  assertOwnedByBusiness(notification, req.user!.businessId!);

  notification.read = true;
  await notification.save();
  res.json(notification);
});
