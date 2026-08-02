import { z } from "zod";

export const updateBusinessSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  category: z.string().min(1).max(120).optional(),
  description: z.string().max(2000).optional(),
  address: z.string().max(200).optional(),
  city: z.string().max(120).optional(),
  phone: z.string().max(40).optional(),
  website: z.string().url().or(z.literal("")).optional(),
  hours: z.string().max(200).optional(),
});

export type UpdateBusinessInput = z.infer<typeof updateBusinessSchema>;
