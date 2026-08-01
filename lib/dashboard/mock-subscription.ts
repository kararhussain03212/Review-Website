import type { Invoice, SubscriptionPlan } from "./types";

export const subscription: SubscriptionPlan = {
  tier: "Pro",
  price: 49,
  renewalDate: "2026-08-27",
  reviewsUsed: 1284,
  reviewsLimit: 2000,
  employeesUsed: 6,
  employeesLimit: 10,
};

export const invoices: Invoice[] = [
  { id: "inv-2026-07", date: "2026-07-27", amount: 49, status: "paid", description: "Pro plan — July 2026" },
  { id: "inv-2026-06", date: "2026-06-27", amount: 49, status: "paid", description: "Pro plan — June 2026" },
  { id: "inv-2026-05", date: "2026-05-27", amount: 49, status: "paid", description: "Pro plan — May 2026" },
  { id: "inv-2026-04", date: "2026-04-27", amount: 29, status: "paid", description: "Starter plan — April 2026" },
];

export const plans = [
  {
    tier: "Free" as const,
    price: 0,
    description: "For businesses just getting started with review collection.",
    features: ["1 QR code", "Up to 50 reviews/mo", "1 team member", "Basic analytics"],
  },
  {
    tier: "Pro" as const,
    price: 49,
    description: "For growing businesses that need more reach and control.",
    features: ["Unlimited QR codes", "Up to 2,000 reviews/mo", "10 team members", "Full analytics + exports"],
  },
  {
    tier: "Business" as const,
    price: 129,
    description: "For multi-location businesses that need advanced controls.",
    features: ["Unlimited everything", "Unlimited team members", "Priority support", "Custom branding"],
  },
];
