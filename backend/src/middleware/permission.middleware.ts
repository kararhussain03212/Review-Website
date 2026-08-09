import type { NextFunction, Request, Response } from "express";
import { Employee } from "../models/Employee.js";
import { fail } from "../utils/apiResponse.js";

type Permission = "reviews" | "analytics" | "qrCodes" | "businessProfile" | "billing";

/**
 * Must run after requireAuth + requireBusiness. The business owner always
 * passes. Anyone else (role "staff"/"manager") must have their own Employee
 * record for this business with the given permission flag set — looked up
 * fresh from the DB every request, never trusted from the client or session.
 */
export function requirePermission(permission: Permission) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (req.user!.role === "owner") {
      next();
      return;
    }

    try {
      const employee = await Employee.findOne({
        businessId: req.user!.businessId,
        userId: req.user!.id,
      });

      if (!employee || employee.status !== "active" || !employee.permissions?.[permission]) {
        fail(res, "You do not have permission to access this resource.", 403);
        return;
      }

      next();
      return;
    } catch (err) {
      next(err);
      return;
    }
  };
}
