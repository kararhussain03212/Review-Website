import { z } from "zod";

export const createQrLocationSchema = z.object({
  name: z.string().min(1).max(120),
});

export type CreateQrLocationInput = z.infer<typeof createQrLocationSchema>;
