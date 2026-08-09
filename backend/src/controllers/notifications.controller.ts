import type { Request, Response } from "express";
import { Notification } from "../models/Notification.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertOwnedByBusiness } from "../middleware/requireBusinessOwnership.js";
import { ok } from "../utils/apiResponse.js";

export const listNotifications = asyncHandler(async (req: Request, res: Response) => {
  const notifications = await Notification.find({ businessId: req.user!.businessId }).sort({
    timestamp: -1,
  });
  ok(res, notifications);
});

export const getUnreadCount = asyncHandler(async (req: Request, res: Response) => {
  const count = await Notification.countDocuments({ businessId: req.user!.businessId, read: false });
  ok(res, { count });
});

export const markNotificationRead = asyncHandler(async (req: Request, res: Response) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    businessId: req.user!.businessId,
  });
  assertOwnedByBusiness(notification, req.user!.businessId!);

  notification.read = true;
  await notification.save();
  ok(res, notification);
});

export const markAllNotificationsRead = asyncHandler(async (req: Request, res: Response) => {
  await Notification.updateMany({ businessId: req.user!.businessId, read: false }, { read: true });
  ok(res, { ok: true });
});

export const deleteNotification = asyncHandler(async (req: Request, res: Response) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    businessId: req.user!.businessId,
  });
  assertOwnedByBusiness(notification, req.user!.businessId!);

  await notification.deleteOne();
  res.status(204).send();
});
