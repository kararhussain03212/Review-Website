import { apiFetch } from "./client";
import type { Review, ReviewStatus } from "@/lib/dashboard/types";

interface BackendReview {
  _id: string;
  customerName: string;
  customerInitials: string;
  rating: number;
  text: string;
  date: string;
  status: ReviewStatus;
  location?: string;
  reply?: string;
}

function toReview(doc: BackendReview): Review {
  return {
    id: doc._id,
    customerName: doc.customerName,
    customerInitials: doc.customerInitials,
    rating: doc.rating as Review["rating"],
    text: doc.text,
    date: doc.date,
    status: doc.status,
    location: doc.location ?? "",
    reply: doc.reply,
  };
}

export async function fetchReviews(): Promise<Review[]> {
  const docs = await apiFetch<BackendReview[]>("/api/reviews");
  return docs.map(toReview);
}

export async function approveReview(id: string): Promise<Review> {
  const doc = await apiFetch<BackendReview>(`/api/reviews/${id}/approve`, { method: "POST" });
  return toReview(doc);
}

export async function rejectReview(id: string): Promise<Review> {
  const doc = await apiFetch<BackendReview>(`/api/reviews/${id}/reject`, { method: "POST" });
  return toReview(doc);
}

export async function replyToReview(id: string, reply: string): Promise<Review> {
  const doc = await apiFetch<BackendReview>(`/api/reviews/${id}/reply`, {
    method: "POST",
    body: JSON.stringify({ reply }),
  });
  return toReview(doc);
}
