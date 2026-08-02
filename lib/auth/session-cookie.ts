import { SESSION_COOKIE_NAME } from "./constants";

const REMEMBER_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export function setSessionCookie(rememberMe: boolean) {
  const maxAge = rememberMe ? `; max-age=${REMEMBER_MAX_AGE}` : "";
  document.cookie = `${SESSION_COOKIE_NAME}=1; path=/${maxAge}; samesite=lax`;
}

export function clearSessionCookie() {
  document.cookie = `${SESSION_COOKIE_NAME}=; path=/; max-age=0`;
}
