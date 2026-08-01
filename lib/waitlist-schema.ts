import { z } from "zod";

export const waitlistSchema = z.object({
  email: z.string().min(1, "Enter your email address").email("Enter a valid email address"),
  businessName: z.string().max(120).optional().or(z.literal("")),
});

export type WaitlistValues = z.infer<typeof waitlistSchema>;
