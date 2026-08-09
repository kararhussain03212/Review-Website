import type { NextFunction, Request, Response } from "express";
import { NotFoundForTenantError } from "./requireBusinessOwnership.js";
import { fail } from "../utils/apiResponse.js";
import { env } from "../config/env.js";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof NotFoundForTenantError) {
    return fail(res, err.message, 404);
  }

  console.error(err);
  const message =
    env.NODE_ENV === "production"
      ? "Internal server error"
      : err instanceof Error
        ? err.message
        : "Internal server error";
  return fail(res, message, 500);
}
