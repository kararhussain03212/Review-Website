import type { NextFunction, Request, Response } from "express";
import { fail } from "../utils/apiResponse.js";

/** Must run after requireAuth — restricts a route to one or more roles (e.g. "owner", "admin"). */
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return fail(res, "You do not have permission to access this resource.", 403);
    }
    next();
    return;
  };
}
