import type { ActivityItem } from "./types";

export const activity: ActivityItem[] = [
  {
    id: "act-1",
    type: "review_received",
    title: "New review received",
    description: "Sarah Mitchell left a 5-star review at Downtown location.",
    timestamp: "2026-07-31T18:42:00-05:00",
  },
  {
    id: "act-2",
    type: "review_approved",
    title: "Review approved",
    description: "James Okafor's review was approved and published.",
    timestamp: "2026-07-31T14:10:00-05:00",
  },
  {
    id: "act-3",
    type: "qr_downloaded",
    title: "QR code downloaded",
    description: "Table QR code (PDF) downloaded for Riverside location.",
    timestamp: "2026-07-30T11:05:00-05:00",
  },
  {
    id: "act-4",
    type: "employee_added",
    title: "Employee added",
    description: "Grace Thompson was invited as Front of House staff.",
    timestamp: "2026-07-29T09:30:00-05:00",
  },
  {
    id: "act-5",
    type: "subscription_renewed",
    title: "Subscription renewed",
    description: "Pro plan renewed for another billing cycle.",
    timestamp: "2026-07-27T08:00:00-05:00",
  },
  {
    id: "act-6",
    type: "review_received",
    title: "New review received",
    description: "Priya Nair left a 4-star review at North Loop location.",
    timestamp: "2026-07-26T20:15:00-05:00",
  },
  {
    id: "act-7",
    type: "review_rejected",
    title: "Review rejected",
    description: "A flagged submission was rejected for spam content.",
    timestamp: "2026-07-25T16:48:00-05:00",
  },
];
