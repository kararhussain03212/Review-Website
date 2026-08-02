# ReviewHub API

Express + TypeScript backend for ReviewHub: authentication (Better Auth), business/review/employee/QR/subscription/billing CRUD (Mongoose/MongoDB), Redis-backed session cache, Resend email, Cloudinary image uploads.

This is a **standalone service** — it is not yet wired to the Next.js frontend (`app/`, `components/`, `lib/auth/` at the repo root still run on mock data). Connecting them is a future step once real credentials exist below.

## 1. Fill in `.env`

`backend/.env` already exists with placeholder values. Replace them with real credentials:

| Variable | Where to get it |
|---|---|
| `MONGODB_URI` | [MongoDB Atlas](https://cloud.mongodb.com) → your cluster → Connect → Drivers |
| `REDIS_URL` | Any managed Redis (Upstash, Redis Cloud) or a local `redis-server` |
| `BETTER_AUTH_SECRET` | Any long random string — e.g. `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | This API's own public URL (`http://localhost:4000` locally) |
| `FRONTEND_URL` | The Next.js app's origin (`http://localhost:3000`) |
| `GOOGLE_CLIENT_ID` / `SECRET` | [Google Cloud Console](https://console.cloud.google.com/apis/credentials) (optional — leave blank to disable Google sign-in) |
| `RESEND_API_KEY` / `RESEND_FROM_EMAIL` | [resend.com/api-keys](https://resend.com/api-keys) |
| `CLOUDINARY_*` | [Cloudinary console](https://cloudinary.com/console) |

## 2. Install & run

```bash
cd backend
npm install
npm run dev        # starts on PORT (default 4000), requires a real MONGODB_URI/REDIS_URL to succeed
```

Other scripts: `npm run typecheck`, `npm run build`, `npm start` (runs the compiled `dist/`).

## Architecture notes

- **Auth is entirely owned by Better Auth** (`src/lib/auth.ts`) — it manages its own `user`/`session`/`account`/`verification` MongoDB collections. There's no separate `User` Mongoose model; `role`, `businessId`, and `subscriptionId` are added to the Better-Auth-managed user via `user.additionalFields`.
- **One MongoDB connection.** `src/config/db.ts` connects once via Mongoose; Better Auth's `mongodbAdapter` reuses that same connection's underlying driver client (`mongoose.connection.getClient().db()`) instead of opening a second connection.
- **Redis is Better Auth's `secondaryStorage`** — sessions are cached in Redis, falling back to Mongo.
- Every non-auth route lives under `/api/*`, sits behind `requireAuth` (validates the Better Auth session) and `requireBusiness` (ensures the user has a linked business), and is scoped to `req.user.businessId` — see `src/middleware/`.
- Mongoose model shapes in `src/models/` mirror the frontend's mock types in `lib/dashboard/types.ts` at the repo root, so a future frontend integration is a drop-in data-source swap rather than a redesign.

## Endpoints

```
ALL   /api/auth/*                 Better Auth (register, login, logout, session, forgot/reset password, Google OAuth)
GET   /health                     liveness check

GET/PATCH  /api/business          the caller's own business
POST       /api/business/logo     Cloudinary logo upload (multipart, field name "logo")

GET/POST        /api/reviews
PATCH/DELETE     /api/reviews/:id

GET/POST        /api/employees
PATCH/DELETE     /api/employees/:id

GET/POST        /api/qr-codes
GET/POST         /api/qr-codes/locations

GET/PATCH   /api/subscription

GET   /api/billing/invoices

GET/PATCH   /api/notifications, /api/notifications/:id

GET   /api/activity
```
