import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { QrCode } from "../models/QrCode.js";
import { QrLocation } from "../models/QrLocation.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertOwnedByBusiness } from "../middleware/requireBusinessOwnership.js";
import { ok, fail } from "../utils/apiResponse.js";
import { logActivity } from "../services/activity.service.js";
import { canUseFeature } from "../lib/features.js";
import { Subscription } from "../models/Subscription.js";
import { env } from "../config/env.js";
import type { CreateQrLocationInput, CreateQrCodeInput } from "../schemas/qr.schema.js";
import type { SubscriptionTier } from "../lib/features.js";

export const listQrCodes = asyncHandler(async (req: Request, res: Response) => {
  const codes = await QrCode.find({ businessId: req.user!.businessId });
  ok(res, codes);
});

export const createQrCode = asyncHandler(async (req: Request, res: Response) => {
  const existingCount = await QrCode.countDocuments({ businessId: req.user!.businessId });
  if (existingCount >= 1) {
    const subscription = await Subscription.findOne({ businessId: req.user!.businessId });
    const tier = (subscription?.tier ?? "Free") as SubscriptionTier;
    if (!canUseFeature(tier, "multipleQrCodes")) {
      return fail(res, "Your plan only allows one QR code. Upgrade to create more.", 403);
    }
  }

  const body = req.body as CreateQrCodeInput;
  const slug = randomUUID().slice(0, 8);
  const qrCode = await QrCode.create({
    businessId: req.user!.businessId,
    name: body?.name || "QR Code",
    slug,
    reviewUrl: `${env.FRONTEND_URL}/r/${slug}`,
  });
  await logActivity(req.user!.businessId!, "qr_created", `New QR code "${qrCode.name}" created`);
  return ok(res, qrCode, 201);
});

export const updateQrCode = asyncHandler(async (req: Request, res: Response) => {
  const qrCode = await QrCode.findOne({ _id: req.params.id, businessId: req.user!.businessId });
  assertOwnedByBusiness(qrCode, req.user!.businessId!);

  if (typeof req.body.active === "boolean") qrCode.active = req.body.active;
  if (typeof req.body.name === "string") qrCode.name = req.body.name;
  await qrCode.save();
  ok(res, qrCode);
});

export const deleteQrCode = asyncHandler(async (req: Request, res: Response) => {
  const qrCode = await QrCode.findOne({ _id: req.params.id, businessId: req.user!.businessId });
  assertOwnedByBusiness(qrCode, req.user!.businessId!);

  await qrCode.deleteOne();
  res.status(204).send();
});

export const listQrLocations = asyncHandler(async (req: Request, res: Response) => {
  const locations = await QrLocation.find({ businessId: req.user!.businessId }).sort({ scans: -1 });
  ok(res, locations);
});

export const createQrLocation = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as CreateQrLocationInput;
  const location = await QrLocation.create({ ...body, businessId: req.user!.businessId });
  ok(res, location, 201);
});
