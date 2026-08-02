import type { Request, Response } from "express";
import { Business } from "../models/Business.js";
import { cloudinary } from "../config/cloudinary.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { NotFoundForTenantError } from "../middleware/requireBusinessOwnership.js";
import type { UpdateBusinessInput } from "../schemas/business.schema.js";

/**
 * Business documents don't carry a `businessId` field (they ARE the tenant
 * root — their own `_id` is what every other resource's `businessId` points
 * at), so ownership here is just "does a business exist at this id" — the
 * id itself comes from the trusted session (`req.user.businessId`), not from
 * client input, so a plain not-found check is sufficient.
 */
async function findMyBusinessOrThrow(businessId: string) {
  const business = await Business.findById(businessId);
  if (!business) {
    throw new NotFoundForTenantError("Business not found");
  }
  return business;
}

export const getMyBusiness = asyncHandler(async (req: Request, res: Response) => {
  const business = await findMyBusinessOrThrow(req.user!.businessId!);
  res.json(business);
});

export const updateMyBusiness = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as UpdateBusinessInput;
  const business = await findMyBusinessOrThrow(req.user!.businessId!);

  Object.assign(business, body);
  await business.save();
  res.json(business);
});

export const uploadBusinessLogo = asyncHandler(async (req: Request, res: Response) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const business = await findMyBusinessOrThrow(req.user!.businessId!);

  const uploadResult = await new Promise<{ secure_url: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "reviewhub/business-logos", resource_type: "image" },
      (err, result) => {
        if (err || !result) return reject(err ?? new Error("Cloudinary upload failed"));
        resolve(result);
      }
    );
    stream.end(file.buffer);
  });

  business.logoUrl = uploadResult.secure_url;
  await business.save();
  res.json(business);
  return;
});
