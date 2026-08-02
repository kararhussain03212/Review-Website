import { createUser, findUserByEmail, verifyPassword } from "./mock-db";
import { DEMO_EMAIL } from "./constants";
import type { AuthUser, MockUserRecord } from "./types";

export class AuthError extends Error {}

function delay(ms = 700) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toAuthUser(record: MockUserRecord): AuthUser {
  return {
    id: record._id,
    name: record.name,
    email: record.email,
    role: record.role,
    businessId: record.businessId,
    subscriptionId: record.subscriptionId,
    isAuthenticated: true,
  };
}

/** TODO: replace with POST /api/auth/register (Express + Better Auth) */
export async function registerAccount(input: { name: string; email: string; password: string }) {
  await delay();
  if (findUserByEmail(input.email)) {
    throw new AuthError("An account with this email already exists.");
  }
  createUser(input);
  return { ok: true as const };
}

/** TODO: replace with POST /api/auth/login (Better Auth session issuance) */
export async function loginWithPassword(input: { email: string; password: string }): Promise<AuthUser> {
  await delay();
  const record = findUserByEmail(input.email);
  if (!record || !verifyPassword(record, input.password)) {
    throw new AuthError("Invalid email or password.");
  }
  return toAuthUser(record);
}

/**
 * TODO: replace with a real Google OAuth redirect + Better Auth callback.
 * Frontend-only mock: always resolves to the seeded demo account, since there is
 * no backend to identify a real distinct Google user.
 */
export async function loginWithGoogleMock(): Promise<AuthUser> {
  await delay(500);
  const record = findUserByEmail(DEMO_EMAIL);
  if (!record) {
    throw new AuthError("Demo account is unavailable.");
  }
  return toAuthUser(record);
}

/**
 * TODO: replace with POST /api/auth/forgot-password (sends a real email via the backend).
 * `email` is unused here because the mock never leaks whether an account exists.
 */
export async function requestPasswordReset(email: string) {
  await delay();
  void email;
  return { ok: true as const };
}

/**
 * TODO: replace with POST /api/auth/reset-password (token + new password verified server-side).
 * `password` is unused here because the mock doesn't persist a new password anywhere.
 */
export async function resetPassword(token: string, password: string) {
  await delay();
  void password;
  if (!token) {
    throw new AuthError("Reset link is invalid or has expired.");
  }
  return { ok: true as const };
}
