import { Activity } from "../models/Activity.js";

type ActivityType =
  | "review_received"
  | "review_approved"
  | "review_rejected"
  | "subscription_renewed"
  | "employee_added"
  | "employee_joined"
  | "qr_downloaded"
  | "qr_created"
  | "business_updated";

export async function logActivity(
  businessId: string,
  type: ActivityType,
  title: string,
  description = ""
) {
  await Activity.create({
    businessId,
    type,
    title,
    description,
    timestamp: new Date().toISOString(),
  });
}
