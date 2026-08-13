import type { LucideIcon } from "lucide-react";

export type ReviewStatus = "pending" | "published" | "rejected";

export interface Review {
  id: string;
  customerName: string;
  customerInitials: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  date: string;
  status: ReviewStatus;
  location: string;
  reply?: string;
  imageUrl?: string;
}

export interface TrendPoint {
  x: string;
  y: number;
}

export interface StatMetric {
  id: string;
  label: string;
  value: number;
  format: "number" | "percent" | "rating";
  change: number;
  icon: LucideIcon;
  trend: TrendPoint[];
}

export interface ChartPoint {
  label: string;
  [series: string]: string | number;
}

export type EmployeeStatus = "active" | "invited" | "suspended";

export interface Employee {
  id: string;
  name: string;
  initials: string;
  role: string;
  email: string;
  status: EmployeeStatus;
  reviewsHandled: number;
  joinedDate: string;
}

export type ActivityType =
  | "review_received"
  | "review_approved"
  | "review_rejected"
  | "subscription_renewed"
  | "employee_added"
  | "employee_joined"
  | "qr_downloaded"
  | "qr_created"
  | "business_updated";

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  icon: LucideIcon;
}

export interface QrLocation {
  id: string;
  name: string;
  scans: number;
  conversion: number;
}

export interface BusinessProfile {
  name: string;
  ownerName: string;
  category: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  website: string;
  hours: string;
  initials: string;
}

export interface SubscriptionPlan {
  tier: "Free" | "Pro" | "Business";
  price: number;
  renewalDate: string;
  reviewsUsed: number;
  reviewsLimit: number;
  employeesUsed: number;
  employeesLimit: number;
}

export interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: "paid" | "pending" | "failed";
  description: string;
}
