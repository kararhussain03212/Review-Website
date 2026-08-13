import { z } from "zod";

export const submitQrReviewSchema = z.object({
  customerName: z.string().min(1).max(120),
  customerInitials: z.string().min(1).max(4),
  customerEmail: z.string().email().optional().or(z.literal("")),
  rating: z.coerce.number().int().min(1).max(5),
  text: z.string().min(1).max(4000),
  location: z.string().max(120).optional(),
});

export type SubmitQrReviewInput = z.infer<typeof submitQrReviewSchema>;

export const listPublicBusinessesQuerySchema = z.object({
  q: z.string().max(200).optional(),
  category: z.string().max(120).optional(),
  city: z.string().max(120).optional(),
  rating: z.coerce.number().min(0).max(5).optional(),
  sort: z.enum(["rating", "reviews", "newest", "az"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const listPublicReviewsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  sort: z.enum(["newest", "oldest", "highest", "lowest"]).optional(),
});
