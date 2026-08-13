import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import { toNodeHandler } from "better-auth/node";
import { getAuth } from "./lib/auth.js";
import { env } from "./config/env.js";
import { businessRouter } from "./routes/business.routes.js";
import { reviewsRouter } from "./routes/reviews.routes.js";
import { employeesRouter } from "./routes/employees.routes.js";
import { qrRouter } from "./routes/qr.routes.js";
import { subscriptionRouter } from "./routes/subscription.routes.js";
import { billingRouter } from "./routes/billing.routes.js";
import { notificationsRouter } from "./routes/notifications.routes.js";
import { activityRouter } from "./routes/activity.routes.js";
import { dashboardRouter } from "./routes/dashboard.routes.js";
import { analyticsRouter } from "./routes/analytics.routes.js";
import { publicRouter } from "./routes/public.routes.js";
import { adminRouter } from "./routes/admin.routes.js";
import { invitationsRouter } from "./routes/invitations.routes.js";
import { accountRouter } from "./routes/account.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        // No Origin header (curl, server-to-server) — allow.
        if (!origin) return callback(null, true);
        if (origin === env.FRONTEND_URL) return callback(null, true);
        // In dev, Next often falls back to the next free port (3001, 3002, …)
        // when 3000 is already taken — trust any localhost port rather than
        // hardcoding one and breaking every time that happens.
        if (env.NODE_ENV !== "production" && /^http:\/\/localhost:\d+$/.test(origin)) {
          return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
      },
      credentials: true,
    })
  );
  app.use(compression());
  app.use(morgan(env.NODE_ENV === "development" ? "dev" : "combined"));

  // Better Auth's Node handler parses the request body itself — it must be
  // mounted before express.json() or it will hang trying to read an
  // already-consumed stream. createApp() is only called after
  // connectDatabase() resolves (see server.ts), so getAuth() is safe here.
  app.all("/api/auth/*", toNodeHandler(getAuth()));

  app.use(express.json());

  app.get("/health", (_req, res) => res.json({ ok: true }));

  app.use("/api/business", businessRouter);
  app.use("/api/reviews", reviewsRouter);
  app.use("/api/employees", employeesRouter);
  app.use("/api/qr-codes", qrRouter);
  app.use("/api/subscription", subscriptionRouter);
  app.use("/api/billing", billingRouter);
  app.use("/api/notifications", notificationsRouter);
  app.use("/api/activity", activityRouter);
  app.use("/api/dashboard", dashboardRouter);
  app.use("/api/analytics", analyticsRouter);
  app.use("/api/public", publicRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api/invitations", invitationsRouter);
  app.use("/api/account", accountRouter);

  app.use(errorHandler);

  return app;
}
