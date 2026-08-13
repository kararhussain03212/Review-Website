import { apiFetch } from "./client";
import type { Review } from "@/lib/dashboard/types";

export interface DashboardData {
  business: { name: string; rating: number };
  statistics: {
    totalReviews: number;
    pendingReviews: number;
    publishedReviews: number;
    averageRating: number;
    qrScans: number;
    monthlyReviews: number;
    activeQrCodes: number;
    reviewResponseRate: number;
    customerSatisfaction: number;
  };
  recentReviews: Array<{
    _id: string;
    customerName: string;
    customerInitials: string;
    rating: Review["rating"];
    text: string;
    date: string;
    status: Review["status"];
    location?: string;
    reply?: string;
    imageUrl?: string;
  }>;
  ratingDistribution: Record<"1" | "2" | "3" | "4" | "5", number>;
}

export async function fetchDashboard(): Promise<DashboardData> {
  return apiFetch<DashboardData>("/api/dashboard");
}
