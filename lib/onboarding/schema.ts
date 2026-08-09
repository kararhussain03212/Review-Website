import { z } from "zod";

export const BUSINESS_CATEGORIES = [
  "Restaurant",
  "Cafe",
  "Hotel",
  "Retail Store",
  "Clothing Store",
  "Pharmacy",
  "Salon",
  "Gym",
  "Hospital",
  "Clinic",
  "Electronics Store",
  "Repair Service",
  "Education",
  "Other",
] as const;

export const businessInfoSchema = z.object({
  name: z.string().min(1, "Business name is required"),
  category: z.string().min(1, "Category is required"),
  description: z.string().max(2000).optional(),
});
export type BusinessInfoValues = z.infer<typeof businessInfoSchema>;

export const businessContactSchema = z.object({
  phone: z.string().max(40).optional(),
  email: z.string().email("Enter a valid email").or(z.literal("")).optional(),
  website: z.string().url("Enter a valid URL").or(z.literal("")).optional(),
  whatsapp: z.string().max(40).optional(),
  social: z.object({
    facebook: z.string().url().or(z.literal("")).optional(),
    instagram: z.string().url().or(z.literal("")).optional(),
    tiktok: z.string().url().or(z.literal("")).optional(),
    linkedin: z.string().url().or(z.literal("")).optional(),
  }),
});
export type BusinessContactValues = z.infer<typeof businessContactSchema>;

export const businessAddressSchema = z.object({
  country: z.string().max(120).optional(),
  state: z.string().max(120).optional(),
  city: z.string().min(1, "City is required"),
  area: z.string().max(120).optional(),
  address: z.string().min(1, "Street address is required"),
  postalCode: z.string().max(30).optional(),
  location: z.object({ lat: z.number(), lng: z.number() }).optional(),
});
export type BusinessAddressValues = z.infer<typeof businessAddressSchema>;

export const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
export type Day = (typeof DAYS)[number];
