import { z } from "zod";

export const createEmployeeSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  role: z.string().min(1).max(80),
});

export const updateEmployeeSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  role: z.string().min(1).max(80).optional(),
  status: z.enum(["active", "invited", "suspended"]).optional(),
});

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
