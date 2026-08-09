export type SubscriptionTier = "Free" | "Pro" | "Business";
export type Feature = "employees" | "analytics" | "advancedAnalytics" | "multipleQrCodes";

const FEATURE_MATRIX: Record<SubscriptionTier, Record<Feature, boolean>> = {
  Free: { employees: false, analytics: true, advancedAnalytics: false, multipleQrCodes: false },
  Pro: { employees: true, analytics: true, advancedAnalytics: true, multipleQrCodes: true },
  Business: { employees: true, analytics: true, advancedAnalytics: true, multipleQrCodes: true },
};

export function canUseFeature(tier: SubscriptionTier, feature: Feature): boolean {
  return FEATURE_MATRIX[tier]?.[feature] ?? false;
}

export const PLAN_CATALOG: Record<
  SubscriptionTier,
  { price: number; reviewsLimit: number; employeesLimit: number; features: Feature[] }
> = {
  Free: { price: 0, reviewsLimit: 100, employeesLimit: 1, features: ["analytics"] },
  Pro: {
    price: 49,
    reviewsLimit: 2000,
    employeesLimit: 10,
    features: ["employees", "analytics", "advancedAnalytics", "multipleQrCodes"],
  },
  Business: {
    price: 149,
    reviewsLimit: 10000,
    employeesLimit: 50,
    features: ["employees", "analytics", "advancedAnalytics", "multipleQrCodes"],
  },
};
