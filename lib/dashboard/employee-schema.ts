import { z } from "zod";

export const inviteEmployeeSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  role: z.enum(["manager", "staff"]),
  permissions: z.object({
    reviews: z.boolean(),
    analytics: z.boolean(),
    qrCodes: z.boolean(),
    businessProfile: z.boolean(),
    billing: z.boolean(),
  }),
});

export type InviteEmployeeValues = z.infer<typeof inviteEmployeeSchema>;
