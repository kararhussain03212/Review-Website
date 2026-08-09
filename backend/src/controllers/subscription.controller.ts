import type { Request, Response } from "express";
import { Subscription } from "../models/Subscription.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertOwnedByBusiness } from "../middleware/requireBusinessOwnership.js";
import { ok } from "../utils/apiResponse.js";
import { logActivity } from "../services/activity.service.js";
import { PLAN_CATALOG, type SubscriptionTier } from "../lib/features.js";
import type { UpdateSubscriptionInput } from "../schemas/subscription.schema.js";

export const getMySubscription = asyncHandler(async (req: Request, res: Response) => {
  const subscription = await Subscription.findOne({ businessId: req.user!.businessId });
  assertOwnedByBusiness(subscription, req.user!.businessId!);
  ok(res, subscription);
});

export const getPlans = asyncHandler(async (_req: Request, res: Response) => {
  ok(
    res,
    Object.entries(PLAN_CATALOG).map(([tier, plan]) => ({ tier, ...plan }))
  );
});

/**
 * No real payment gateway is wired into this codebase (no Stripe/etc keys),
 * so "checkout" is a self-serve plan switch rather than an actual charge —
 * it applies the plan's limits immediately. Swap this for a real
 * gateway-driven flow (webhook-confirmed) before taking real payments.
 */
export const checkout = asyncHandler(async (req: Request, res: Response) => {
  const { tier } = req.body as UpdateSubscriptionInput;
  const subscription = await Subscription.findOne({ businessId: req.user!.businessId });
  assertOwnedByBusiness(subscription, req.user!.businessId!);

  const plan = PLAN_CATALOG[tier as SubscriptionTier];
  subscription.tier = tier;
  subscription.status = "active";
  subscription.price = plan.price;
  subscription.reviewsLimit = plan.reviewsLimit;
  subscription.employeesLimit = plan.employeesLimit;
  subscription.renewalDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  await subscription.save();
  await logActivity(req.user!.businessId!, "subscription_renewed", `Subscription updated to ${tier}`);
  ok(res, subscription);
});

export const cancelSubscription = asyncHandler(async (req: Request, res: Response) => {
  const subscription = await Subscription.findOne({ businessId: req.user!.businessId });
  assertOwnedByBusiness(subscription, req.user!.businessId!);

  subscription.status = "cancelled";
  await subscription.save();
  await logActivity(req.user!.businessId!, "subscription_renewed", "Subscription cancelled");
  ok(res, subscription);
});
