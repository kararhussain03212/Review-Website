import { z } from "zod";

export const businessProfileSchema = z.object({
  name: z.string().min(2, "Business name is required"),
  ownerName: z.string().min(2, "Owner name is required"),
  category: z.string().min(2, "Category is required"),
  description: z.string().max(280, "Keep it under 280 characters").optional(),
  address: z.string().min(2, "Address is required"),
  city: z.string().min(2, "City is required"),
  phone: z.string().min(7, "Enter a valid phone number"),
  website: z.string().min(2, "Website is required"),
  hours: z.string().min(2, "Business hours are required"),
});

export type BusinessProfileValues = z.infer<typeof businessProfileSchema>;
