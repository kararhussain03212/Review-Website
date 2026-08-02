import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { QrCode } from "../models/QrCode.js";
import { QrLocation } from "../models/QrLocation.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { env } from "../config/env.js";
import type { CreateQrLocationInput } from "../schemas/qr.schema.js";

export const listQrCodes = asyncHandler(async (req: Request, res: Response) => {
  const codes = await QrCode.find({ businessId: req.user!.businessId });
  res.json(codes);
});

export const createQrCode = asyncHandler(async (req: Request, res: Response) => {
  const slug = randomUUID().slice(0, 8);
  const qrCode = await QrCode.create({
    businessId: req.user!.businessId,
    slug,
    reviewUrl: `${env.FRONTEND_URL}/r/${slug}`,
  });
  res.status(201).json(qrCode);
});

export const listQrLocations = asyncHandler(async (req: Request, res: Response) => {
  const locations = await QrLocation.find({ businessId: req.user!.businessId }).sort({ scans: -1 });
  res.json(locations);
});

export const createQrLocation = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as CreateQrLocationInput;
  const location = await QrLocation.create({ ...body, businessId: req.user!.businessId });
  res.status(201).json(location);
});
