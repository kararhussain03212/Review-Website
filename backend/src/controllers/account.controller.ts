import type { Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { getAuth } from "../lib/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ok, fail } from "../utils/apiResponse.js";
import type { SetPasswordInput } from "../schemas/account.schema.js";

/**
 * `auth.api.setPassword` is marked SERVER_ONLY by Better Auth (it links a
 * "credential" account onto a session that so far only has an OAuth
 * provider), so it can't be called from the browser via authClient — it has
 * to be proxied through our own authenticated route. It throws if the user
 * already has a password, which is the correct behavior here: those users
 * go through `authClient.changePassword` instead, which verifies the
 * current password first.
 */
export const setAccountPassword = asyncHandler(async (req: Request, res: Response) => {
  const { newPassword } = req.body as SetPasswordInput;

  try {
    await getAuth().api.setPassword({
      headers: fromNodeHeaders(req.headers),
      body: { newPassword },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not set your password.";
    return fail(res, message, 400);
  }

  return ok(res, { status: true });
});
