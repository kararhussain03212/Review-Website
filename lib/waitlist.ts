import type { WaitlistValues } from "@/lib/waitlist-schema";

/**
 * Not wired to a real backend yet.
 * TODO: replace with a POST to an /api/waitlist route (e.g. backed by Resend/Supabase).
 */
export async function submitToWaitlist(values: WaitlistValues): Promise<{ ok: true }> {
  if (process.env.NODE_ENV === "development") {
    console.info("[waitlist] stub submission", values);
  }
  await new Promise((resolve) => setTimeout(resolve, 900));
  return { ok: true };
}
