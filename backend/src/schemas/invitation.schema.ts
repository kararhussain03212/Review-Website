import { z } from "zod";

const permissionsSchema = z.object({
  reviews: z.boolean().default(true),
  analytics: z.boolean().default(false),
  qrCodes: z.boolean().default(false),
  businessProfile: z.boolean().default(false),
  billing: z.boolean().default(false),
});

export const createInvitationSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(120),
  role: z.enum(["manager", "staff"]),
  permissions: permissionsSchema,
});

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;
