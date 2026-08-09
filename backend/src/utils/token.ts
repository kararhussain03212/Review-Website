import { randomBytes, createHash } from "node:crypto";

/** Raw token goes in the emailed URL; only its hash is ever persisted. */
export function generateToken(): { raw: string; hash: string } {
  const raw = randomBytes(32).toString("hex");
  return { raw, hash: hashToken(raw) };
}

export function hashToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}
