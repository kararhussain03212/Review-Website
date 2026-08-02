import { z } from "zod";

export const updateSubscriptionSchema = z.object({
  tier: z.enum(["Free", "Pro", "Business"]),
});

export type UpdateSubscriptionInput = z.infer<typeof updateSubscriptionSchema>;
