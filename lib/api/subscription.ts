import { apiFetch } from "./client";
import type { SubscriptionPlan } from "@/lib/dashboard/types";

interface BackendSubscription {
  tier: "Free" | "Pro" | "Business";
  status: string;
  price: number;
  renewalDate: string;
  reviewsUsed: number;
  reviewsLimit: number;
  employeesUsed: number;
  employeesLimit: number;
}

export interface PlanCatalogEntry {
  tier: "Free" | "Pro" | "Business";
  price: number;
  reviewsLimit: number;
  employeesLimit: number;
}

function toSubscription(doc: BackendSubscription): SubscriptionPlan {
  return {
    tier: doc.tier,
    price: doc.price,
    renewalDate: doc.renewalDate,
    reviewsUsed: doc.reviewsUsed,
    reviewsLimit: doc.reviewsLimit,
    employeesUsed: doc.employeesUsed,
    employeesLimit: doc.employeesLimit,
  };
}

export async function fetchSubscription(): Promise<SubscriptionPlan & { status: string }> {
  const doc = await apiFetch<BackendSubscription>("/api/subscription");
  return { ...toSubscription(doc), status: doc.status };
}

export async function fetchPlanCatalog(): Promise<PlanCatalogEntry[]> {
  return apiFetch<PlanCatalogEntry[]>("/api/subscription/plans");
}

export async function checkoutPlan(tier: "Free" | "Pro" | "Business"): Promise<void> {
  await apiFetch("/api/subscription/checkout", { method: "POST", body: JSON.stringify({ tier }) });
}

export async function cancelSubscription(): Promise<void> {
  await apiFetch("/api/subscription/cancel", { method: "POST" });
}
