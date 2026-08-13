import { authClient } from "./client";
import type { AuthUser, UserRole } from "./types";

export class AuthError extends Error {}

interface SessionUser {
  id: string;
  name: string;
  email: string;
  role?: string;
  businessId?: string;
  subscriptionId?: string;
}

function toAuthUser(user: SessionUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: (user.role as UserRole) ?? "owner",
    businessId: user.businessId ?? "",
    subscriptionId: user.subscriptionId ?? "",
    isAuthenticated: true,
  };
}

export async function registerAccount(input: { name: string; email: string; password: string }) {
  const { error } = await authClient.signUp.email({
    name: input.name,
    email: input.email,
    password: input.password,
  });
  if (error) {
    throw new AuthError(error.message ?? "Could not create account.");
  }
  return { ok: true as const };
}

export async function loginWithPassword(input: {
  email: string;
  password: string;
  rememberMe?: boolean;
}): Promise<AuthUser> {
  const { data, error } = await authClient.signIn.email({
    email: input.email,
    password: input.password,
    rememberMe: input.rememberMe,
  });
  if (error || !data?.user) {
    throw new AuthError(error?.message ?? "Invalid email or password.");
  }
  return toAuthUser(data.user as SessionUser);
}

/** Redirects to Google's OAuth consent screen; resolves only if the redirect fails to start. */
export async function loginWithGoogle() {
  await authClient.signIn.social({
    provider: "google",
    callbackURL: `${window.location.origin}/dashboard`,
  });
}

export async function requestPasswordReset(email: string) {
  const { error } = await authClient.forgetPassword({
    email,
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) {
    throw new AuthError(error.message ?? "Something went wrong.");
  }
  return { ok: true as const };
}

export async function resetPassword(token: string, password: string) {
  if (!token) {
    throw new AuthError("Reset link is invalid or has expired.");
  }
  const { error } = await authClient.resetPassword({ newPassword: password, token });
  if (error) {
    throw new AuthError(error.message ?? "Reset link is invalid or has expired.");
  }
  return { ok: true as const };
}

export async function changePassword(input: {
  currentPassword: string;
  newPassword: string;
  revokeOtherSessions?: boolean;
}) {
  const { error } = await authClient.changePassword({
    currentPassword: input.currentPassword,
    newPassword: input.newPassword,
    revokeOtherSessions: input.revokeOtherSessions,
  });
  if (error) {
    throw new AuthError(error.message ?? "Could not change your password.");
  }
  return { ok: true as const };
}

export async function logout() {
  await authClient.signOut();
}

/** Reads the real, server-verified session (used to sync the client store on load). */
export async function getCurrentUser(): Promise<AuthUser | null> {
  const { data } = await authClient.getSession();
  if (!data?.user) return null;
  return toAuthUser(data.user as SessionUser);
}
