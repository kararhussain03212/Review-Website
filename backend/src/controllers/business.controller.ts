import type { Request, Response } from "express";
import { Business } from "../models/Business.js";
import { cloudinary } from "../config/cloudinary.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { NotFoundForTenantError } from "../middleware/requireBusinessOwnership.js";
import { ok, fail } from "../utils/apiResponse.js";
import { computeProfileCompletion, isBusinessPublishable } from "../services/business.service.js";
import { logActivity } from "../services/activity.service.js";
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

function uploadToCloudinary(buffer: Buffer, folder: string): Promise<{ secure_url: string; public_id: string }> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: "image" }, (err, result) => {
      if (err || !result) return reject(err ?? new Error("Cloudinary upload failed"));
      resolve(result);
    });
    stream.end(buffer);
  });
}

export const getMyBusiness = asyncHandler(async (req: Request, res: Response) => {
  const business = await findMyBusinessOrThrow(req.user!.businessId!);
  ok(res, business);
});

export const updateMyBusiness = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as UpdateBusinessInput;
  const business = await findMyBusinessOrThrow(req.user!.businessId!);

  Object.assign(business, body);
  await business.save();
  await logActivity(req.user!.businessId!, "business_updated", "Business profile updated");
  ok(res, business);
});

export const getProfileStatus = asyncHandler(async (req: Request, res: Response) => {
  const business = await findMyBusinessOrThrow(req.user!.businessId!);
  ok(res, computeProfileCompletion(business));
});

export const publishBusiness = asyncHandler(async (req: Request, res: Response) => {
  const business = await findMyBusinessOrThrow(req.user!.businessId!);

  const { publishable, missingFields } = isBusinessPublishable(business);
  if (!publishable) {
    return fail(res, "Complete the required profile fields before publishing.", 422, { missingFields });
  }

  business.status = "published";
  await business.save();
  await logActivity(req.user!.businessId!, "business_updated", "Business published");
  return ok(res, business);
});

export const unpublishBusiness = asyncHandler(async (req: Request, res: Response) => {
  const business = await findMyBusinessOrThrow(req.user!.businessId!);

  business.status = "unpublished";
  await business.save();
  await logActivity(req.user!.businessId!, "business_updated", "Business unpublished");
  ok(res, business);
});

export const uploadBusinessLogo = asyncHandler(async (req: Request, res: Response) => {
  const file = req.file;
  if (!file) {
    return fail(res, "No file uploaded", 400);
  }

  const business = await findMyBusinessOrThrow(req.user!.businessId!);
  const uploadResult = await uploadToCloudinary(file.buffer, "reviewhub/business-logos");

  business.logoUrl = uploadResult.secure_url;
  await business.save();
  return ok(res, business);
});

export const uploadBusinessCover = asyncHandler(async (req: Request, res: Response) => {
  const file = req.file;
  if (!file) {
    return fail(res, "No file uploaded", 400);
  }

  const business = await findMyBusinessOrThrow(req.user!.businessId!);
  const uploadResult = await uploadToCloudinary(file.buffer, "reviewhub/business-covers");

  business.coverImageUrl = uploadResult.secure_url;
  await business.save();
  return ok(res, business);
});

export const uploadBusinessGalleryImage = asyncHandler(async (req: Request, res: Response) => {
  const file = req.file;
  if (!file) {
    return fail(res, "No file uploaded", 400);
  }

  const business = await findMyBusinessOrThrow(req.user!.businessId!);
  const uploadResult = await uploadToCloudinary(file.buffer, "reviewhub/business-gallery");

  business.gallery.push({ url: uploadResult.secure_url, publicId: uploadResult.public_id, type: "gallery" });
  await business.save();
  return ok(res, business);
});

export const removeBusinessGalleryImage = asyncHandler(async (req: Request, res: Response) => {
  const business = await findMyBusinessOrThrow(req.user!.businessId!);
  const image = business.gallery.id(req.params.imageId);
  if (!image) {
    return fail(res, "Image not found", 404);
  }

  if (image.publicId) {
    await cloudinary.uploader.destroy(image.publicId).catch(() => {});
  }
  business.gallery.pull({ _id: req.params.imageId });
  await business.save();
  return ok(res, business);
});
