import { z } from "zod";

export const inviteEmployeeSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  role: z.string().min(2, "Role is required"),
});

export type InviteEmployeeValues = z.infer<typeof inviteEmployeeSchema>;
