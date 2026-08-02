import type { Request, Response } from "express";
import { Subscription } from "../models/Subscription.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertOwnedByBusiness } from "../middleware/requireBusinessOwnership.js";
import type { UpdateSubscriptionInput } from "../schemas/subscription.schema.js";

const PLAN_LIMITS: Record<string, { price: number; reviewsLimit: number; employeesLimit: number }> = {
  Free: { price: 0, reviewsLimit: 100, employeesLimit: 1 },
  Pro: { price: 49, reviewsLimit: 2000, employeesLimit: 10 },
  Business: { price: 149, reviewsLimit: 10000, employeesLimit: 50 },
};

export const getMySubscription = asyncHandler(async (req: Request, res: Response) => {
  const subscription = await Subscription.findOne({ businessId: req.user!.businessId });
  assertOwnedByBusiness(subscription, req.user!.businessId!);
  res.json(subscription);
});

export const updateMySubscription = asyncHandler(async (req: Request, res: Response) => {
  const { tier } = req.body as UpdateSubscriptionInput;
  const subscription = await Subscription.findOne({ businessId: req.user!.businessId });
  assertOwnedByBusiness(subscription, req.user!.businessId!);

  const plan = PLAN_LIMITS[tier];
  subscription.tier = tier;
  subscription.price = plan.price;
  subscription.reviewsLimit = plan.reviewsLimit;
  subscription.employeesLimit = plan.employeesLimit;
  await subscription.save();
  res.json(subscription);
});
