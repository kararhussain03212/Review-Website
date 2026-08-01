import {
  MessageSquare,
  Clock,
  CheckCircle2,
  Star,
  QrCode,
  Smile,
  TrendingUp,
  Users,
} from "lucide-react";
import type { StatMetric } from "./types";

function trend(values: number[]) {
  return values.map((y, i) => ({ x: `${i}`, y }));
}

export const statMetrics: StatMetric[] = [
  {
    id: "total-reviews",
    label: "Total Reviews",
    value: 1284,
    format: "number",
    change: 12.4,
    icon: MessageSquare,
    trend: trend([40, 44, 42, 48, 52, 58, 61, 66]),
  },
  {
    id: "pending-reviews",
    label: "Pending Reviews",
    value: 18,
    format: "number",
    change: -8.2,
    icon: Clock,
    trend: trend([28, 26, 24, 22, 21, 19, 20, 18]),
  },
  {
    id: "published-reviews",
    label: "Published Reviews",
    value: 1204,
    format: "number",
    change: 9.6,
    icon: CheckCircle2,
    trend: trend([36, 40, 41, 44, 48, 52, 55, 60]),
  },
  {
    id: "average-rating",
    label: "Average Rating",
    value: 4.7,
    format: "rating",
    change: 2.1,
    icon: Star,
    trend: trend([4.5, 4.5, 4.6, 4.6, 4.6, 4.7, 4.7, 4.7]),
  },
  {
    id: "qr-scans",
    label: "QR Code Scans",
    value: 5462,
    format: "number",
    change: 21.3,
    icon: QrCode,
    trend: trend([180, 210, 205, 240, 260, 290, 310, 340]),
  },
  {
    id: "customer-satisfaction",
    label: "Customer Satisfaction",
    value: 94,
    format: "percent",
    change: 3.5,
    icon: Smile,
    trend: trend([88, 89, 90, 91, 92, 93, 93, 94]),
  },
  {
    id: "monthly-growth",
    label: "Monthly Growth",
    value: 16,
    format: "percent",
    change: 4.8,
    icon: TrendingUp,
    trend: trend([8, 9, 11, 10, 13, 14, 15, 16]),
  },
  {
    id: "active-employees",
    label: "Active Employees",
    value: 9,
    format: "number",
    change: 0,
    icon: Users,
    trend: trend([7, 7, 8, 8, 8, 9, 9, 9]),
  },
];
