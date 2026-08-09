import type { Request, Response } from "express";
import { Activity } from "../models/Activity.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ok } from "../utils/apiResponse.js";

export const listActivity = asyncHandler(async (req: Request, res: Response) => {
  const activity = await Activity.find({ businessId: req.user!.businessId })
    .sort({ timestamp: -1 })
    .limit(50);
  ok(res, activity);
});
