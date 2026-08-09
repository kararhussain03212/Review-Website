import { z } from "zod";

export const createQrLocationSchema = z.object({
  name: z.string().min(1).max(120),
});

export const createQrCodeSchema = z.object({
  name: z.string().min(1).max(120).optional(),
});

export const updateQrCodeSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  active: z.boolean().optional(),
});

export type CreateQrLocationInput = z.infer<typeof createQrLocationSchema>;
export type CreateQrCodeInput = z.infer<typeof createQrCodeSchema>;
export type UpdateQrCodeInput = z.infer<typeof updateQrCodeSchema>;
