import type { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { getAuth } from "../lib/auth.js";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const session = await getAuth().api.getSession({ headers: fromNodeHeaders(req.headers) });

    if (!session?.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = session.user as typeof session.user & {
      role?: string;
      businessId?: string;
      subscriptionId?: string;
    };

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role ?? "owner",
      businessId: user.businessId,
      subscriptionId: user.subscriptionId,
    };

    next();
    return;
  } catch (err) {
    next(err);
    return;
  }
}
