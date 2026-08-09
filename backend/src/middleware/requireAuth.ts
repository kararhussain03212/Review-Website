import type { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { ObjectId } from "mongodb";
import { getAuth } from "../lib/auth.js";
import { getRawDb } from "../config/db.js";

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

    let businessId = user.businessId;
    let subscriptionId = user.subscriptionId;

    // Better Auth's session cache can briefly hold a snapshot of the user
    // taken before the signup hook (business.service.ts) finished writing
    // businessId/subscriptionId — most likely right after a first-time OAuth
    // signup. Re-read those two fields straight from Mongo rather than reject
    // a legitimate, just-created account.
    if (!businessId) {
      const fresh = await getRawDb()
        .collection("user")
        .findOne(
          { _id: new ObjectId(user.id) },
          { projection: { businessId: 1, subscriptionId: 1 } }
        );
      businessId = fresh?.businessId ?? undefined;
      subscriptionId = fresh?.subscriptionId ?? subscriptionId;
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role ?? "owner",
      businessId,
      subscriptionId,
    };

    next();
    return;
  } catch (err) {
    next(err);
    return;
  }
}
