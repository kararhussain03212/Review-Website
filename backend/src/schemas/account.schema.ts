import { z } from "zod";

export const setPasswordSchema = z.object({
  newPassword: z.string().min(8).max(128),
});

export type SetPasswordInput = z.infer<typeof setPasswordSchema>;
