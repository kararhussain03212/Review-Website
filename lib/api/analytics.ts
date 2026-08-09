import { apiFetch } from "./client";

export interface AnalyticsData {
  summary: { totalReviews: number; averageRating: number; qrScans: number };
  reviewsOverTime: Array<{ date: string; reviewsReceived: number; reviewsPublished: number }>;
  qrScansOverTime: Array<{ date: string; qrScans: number }>;
  ratingDistribution: Record<"1" | "2" | "3" | "4" | "5", number>;
}

export type AnalyticsRange = "7d" | "30d" | "90d" | "12m";

export async function fetchAnalytics(range: AnalyticsRange = "30d"): Promise<AnalyticsData> {
  return apiFetch<AnalyticsData>(`/api/analytics?range=${range}`);
}
