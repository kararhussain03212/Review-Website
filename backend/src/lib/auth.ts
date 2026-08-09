import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { getRawDb } from "../config/db.js";
import { redis } from "../config/redis.js";
import { env } from "../config/env.js";
import { sendResetPasswordEmail, sendVerificationEmail } from "./email.js";
import { provisionBusinessForNewUser } from "../services/business.service.js";
import { tryAutoLinkInvitedSignup } from "../services/invitation.service.js";

/**
 * Better Auth owns its own `user` / `session` / `account` / `verification`
 * collections in MongoDB — there is intentionally no separate Mongoose `User`
 * model in this backend. `role`, `businessId`, and `subscriptionId` are added
 * to the Better-Auth-managed user document via `user.additionalFields` so the
 * shape matches the frontend's `AuthUser` type (see lib/auth/types.ts on the
 * Next.js side).
 *
 * Built lazily via `getAuth()` (not at module import time): `getRawDb()` needs
 * `mongoose.connect()` to have already resolved, which only happens inside
 * `server.ts`'s `main()`. Constructing this eagerly at the top of the module
 * would run before that connection exists.
 */
function buildAuth() {
  return betterAuth({
    database: mongodbAdapter(getRawDb()),

    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    // Dev fallback ports (Next.js picks 3001, 3002, … when 3000 is taken) —
    // production should only ever have FRONTEND_URL itself trusted.
    trustedOrigins:
      env.NODE_ENV === "production"
        ? [env.FRONTEND_URL]
        : [env.FRONTEND_URL, ...Array.from({ length: 6 }, (_, i) => `http://localhost:${3000 + i}`)],

    // Redis-backed session cache: sessions are read/written through Redis
    // first, falling back to the Mongo-backed session collection.
    secondaryStorage: {
      get: async (key) => (await redis.get(key)) ?? null,
      set: async (key, value, ttlSeconds) => {
        if (ttlSeconds) {
          await redis.set(key, value, "EX", ttlSeconds);
        } else {
          await redis.set(key, value);
        }
      },
      delete: async (key) => {
        await redis.del(key);
      },
    },

    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      sendResetPassword: async ({ user, url }) => {
        await sendResetPasswordEmail(user.email, url);
      },
    },

    emailVerification: {
      sendVerificationEmail: async ({ user, url }) => {
        await sendVerificationEmail(user.email, url);
      },
    },

    socialProviders:
      env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: env.GOOGLE_CLIENT_ID,
              clientSecret: env.GOOGLE_CLIENT_SECRET,
            },
          }
        : undefined,

    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            // A pending employee invitation for this exact email takes priority:
            // the signup links them into the inviting business instead of
            // provisioning a new one of their own.
            const linked = await tryAutoLinkInvitedSignup({
              id: user.id,
              name: user.name,
              email: user.email,
            });
            if (linked) return;

            // Otherwise every signup provisions its own tenant (Business +
            // Subscription) and links it back onto the user record — see
            // business.service.ts. This is what makes req.user.businessId
            // non-null for every authenticated route.
            await provisionBusinessForNewUser({ id: user.id, name: user.name });
          },
        },
      },
    },

    user: {
      additionalFields: {
        role: {
          type: "string",
          defaultValue: "owner",
          input: false,
        },
        businessId: {
          type: "string",
          required: false,
          input: false,
        },
        subscriptionId: {
          type: "string",
          required: false,
          input: false,
        },
      },
    },
  });
}

export type Auth = ReturnType<typeof buildAuth>;

let authInstance: Auth | undefined;

/**
 * Call only after `connectDatabase()` has resolved (i.e. from request
 * handlers, not from top-level module code) — see the note above.
 */
export function getAuth(): Auth {
  if (!authInstance) {
    authInstance = buildAuth();
  }
  return authInstance;
}
