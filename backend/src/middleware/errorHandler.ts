import type { NextFunction, Request, Response } from "express";
import { NotFoundForTenantError } from "./requireBusinessOwnership.js";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof NotFoundForTenantError) {
    return res.status(404).json({ error: err.message });
  }

  console.error(err);
  const message = err instanceof Error ? err.message : "Internal server error";
  res.status(500).json({ error: message });
  return;
}
