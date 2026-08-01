import { MessageSquare, CheckCircle2, CreditCard, Users, QrCode } from "lucide-react";
import type { NotificationItem } from "./types";

export const notifications: NotificationItem[] = [
  {
    id: "notif-1",
    title: "New review needs your attention",
    description: "Emma Rodriguez left a 3-star review — a reply could help.",
    timestamp: "2026-07-31T18:42:00-05:00",
    read: false,
    icon: MessageSquare,
  },
  {
    id: "notif-2",
    title: "Review published",
    description: "Your reply to James Okafor's review went live.",
    timestamp: "2026-07-31T14:12:00-05:00",
    read: false,
    icon: CheckCircle2,
  },
  {
    id: "notif-3",
    title: "QR scan milestone",
    description: "Your Downtown QR code just passed 2,000 scans.",
    timestamp: "2026-07-30T09:00:00-05:00",
    read: true,
    icon: QrCode,
  },
  {
    id: "notif-4",
    title: "Invoice paid",
    description: "Your Pro plan invoice for July was paid successfully.",
    timestamp: "2026-07-27T08:00:00-05:00",
    read: true,
    icon: CreditCard,
  },
  {
    id: "notif-5",
    title: "Employee invitation accepted",
    description: "Grace Thompson accepted her invite and joined the team.",
    timestamp: "2026-07-24T13:20:00-05:00",
    read: true,
    icon: Users,
  },
];
