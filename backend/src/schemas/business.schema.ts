import { z } from "zod";

const openingDaySchema = z.object({
  isOpen: z.boolean(),
  is24h: z.boolean().optional(),
  open: z.string().max(10).optional(),
  close: z.string().max(10).optional(),
});

const socialSchema = z.object({
  facebook: z.string().url().or(z.literal("")).optional(),
  instagram: z.string().url().or(z.literal("")).optional(),
  tiktok: z.string().url().or(z.literal("")).optional(),
  linkedin: z.string().url().or(z.literal("")).optional(),
});

export const updateBusinessSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  category: z.string().min(1).max(120).optional(),
  description: z.string().max(2000).optional(),

  address: z.string().max(200).optional(),
  city: z.string().max(120).optional(),
  country: z.string().max(120).optional(),
  state: z.string().max(120).optional(),
  area: z.string().max(120).optional(),
  postalCode: z.string().max(30).optional(),
  location: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),

  phone: z.string().max(40).optional(),
  email: z.string().email().or(z.literal("")).optional(),
  website: z.string().url().or(z.literal("")).optional(),
  whatsapp: z.string().max(40).optional(),
  social: socialSchema.optional(),

  hours: z.string().max(200).optional(),
  openingHours: z
    .object({
      monday: openingDaySchema.optional(),
      tuesday: openingDaySchema.optional(),
      wednesday: openingDaySchema.optional(),
      thursday: openingDaySchema.optional(),
      friday: openingDaySchema.optional(),
      saturday: openingDaySchema.optional(),
      sunday: openingDaySchema.optional(),
    })
    .optional(),
});

export type UpdateBusinessInput = z.infer<typeof updateBusinessSchema>;
