import {
  Building2,
  CheckCircle2,
  CreditCard,
  MessageSquare,
  QrCode,
  UserPlus,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { formatRelativeTime } from "@/lib/dashboard/format";
import type { ActivityItem, ActivityType } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";

const ICONS: Record<ActivityType, LucideIcon> = {
  review_received: MessageSquare,
  review_approved: CheckCircle2,
  review_rejected: XCircle,
  subscription_renewed: CreditCard,
  employee_added: UserPlus,
  employee_joined: UserPlus,
  qr_downloaded: QrCode,
  qr_created: QrCode,
  business_updated: Building2,
};

const COLORS: Record<ActivityType, string> = {
  review_received: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  review_approved: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  review_rejected: "bg-red-500/10 text-red-600 dark:text-red-400",
  subscription_renewed: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  employee_added: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  employee_joined: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  qr_downloaded: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  qr_created: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  business_updated: "bg-slate-500/10 text-slate-600 dark:text-slate-400",
};

export function ActivityRow({ item }: { item: ActivityItem }) {
  const Icon = ICONS[item.type];

  return (
    <div className="flex items-start gap-3">
      <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", COLORS[item.type])}>
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">{item.title}</p>
        <p className="text-sm text-muted-foreground">{item.description}</p>
      </div>
      <span className="shrink-0 text-xs text-muted-foreground/70">
        {formatRelativeTime(item.timestamp)}
      </span>
    </div>
  );
}
