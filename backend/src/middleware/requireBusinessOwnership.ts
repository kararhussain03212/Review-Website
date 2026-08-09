import type { NextFunction, Request, Response } from "express";
import { fail } from "../utils/apiResponse.js";

/**
 * Ensures the authenticated user is linked to a business before hitting any
 * business-scoped resource route. Must run after `requireAuth`.
 */
export function requireBusiness(req: Request, res: Response, next: NextFunction) {
  if (!req.user?.businessId) {
    return fail(res, "No business associated with this account yet", 403);
  }
  next();
  return;
}

/**
 * Throws a 404-shaped error if a fetched document's businessId doesn't match
 * the authenticated user's business — used inside controllers after a
 * findById/findOne lookup so cross-tenant access looks identical to "not found".
 */
export class NotFoundForTenantError extends Error {}

export function assertOwnedByBusiness<T extends { businessId: unknown }>(
  doc: T | null,
  businessId: string
): asserts doc is T {
  if (!doc || String(doc.businessId) !== businessId) {
    throw new NotFoundForTenantError("Resource not found");
  }
}
