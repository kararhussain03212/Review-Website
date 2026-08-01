import {
  LayoutDashboard,
  MessageSquare,
  Clock,
  CheckCircle2,
  QrCode,
  BarChart3,
  Building2,
  Users,
  CreditCard,
  Receipt,
  Bell,
  Settings,
  HelpCircle,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  section: "main" | "reviews" | "business" | "account";
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, section: "main" },
  { label: "Reviews", href: "/dashboard/reviews", icon: MessageSquare, section: "reviews" },
  { label: "Pending Reviews", href: "/dashboard/reviews?tab=pending", icon: Clock, section: "reviews" },
  { label: "Published Reviews", href: "/dashboard/published", icon: CheckCircle2, section: "reviews" },
  { label: "QR Codes", href: "/dashboard/qr-codes", icon: QrCode, section: "business" },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3, section: "business" },
  { label: "Business Profile", href: "/dashboard/business-profile", icon: Building2, section: "business" },
  { label: "Employees", href: "/dashboard/employees", icon: Users, section: "business" },
  { label: "Subscription", href: "/dashboard/subscription", icon: CreditCard, section: "account" },
  { label: "Billing", href: "/dashboard/billing", icon: Receipt, section: "account" },
  { label: "Notifications", href: "/dashboard/notifications", icon: Bell, section: "account" },
  { label: "Settings", href: "/dashboard/settings", icon: Settings, section: "account" },
  { label: "Help Center", href: "/dashboard/help", icon: HelpCircle, section: "account" },
];

export const NAV_SECTIONS: { id: NavItem["section"]; label: string }[] = [
  { id: "main", label: "Overview" },
  { id: "reviews", label: "Reviews" },
  { id: "business", label: "Business" },
  { id: "account", label: "Account" },
];
