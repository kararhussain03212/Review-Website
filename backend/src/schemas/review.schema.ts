import { z } from "zod";

export const createReviewSchema = z.object({
  customerName: z.string().min(1).max(120),
  customerInitials: z.string().min(1).max(4),
  rating: z.number().int().min(1).max(5),
  text: z.string().min(1).max(4000),
  date: z.string().min(1),
  location: z.string().max(120).optional(),
});

export const updateReviewSchema = z.object({
  status: z.enum(["pending", "published", "rejected"]).optional(),
  reply: z.string().max(2000).optional(),
});

export const replyReviewSchema = z.object({
  reply: z.string().min(1).max(2000),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
export type ReplyReviewInput = z.infer<typeof replyReviewSchema>;
