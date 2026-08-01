import { formatRelativeTime } from "@/lib/dashboard/format";
import { cn } from "@/lib/utils";
import type { NotificationItem } from "@/lib/dashboard/types";

export function NotificationRow({
  notification,
  onToggleRead,
}: {
  notification: NotificationItem;
  onToggleRead?: (id: string) => void;
}) {
  const Icon = notification.icon;

  return (
    <button
      type="button"
      onClick={() => onToggleRead?.(notification.id)}
      className={cn(
        "flex w-full items-start gap-3 rounded-lg p-3 text-left transition-colors hover:bg-muted/60",
        !notification.read && "bg-primary/5"
      )}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
        <Icon className="size-4 text-muted-foreground" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">{notification.title}</p>
        <p className="text-sm text-muted-foreground">{notification.description}</p>
        <p className="mt-0.5 text-xs text-muted-foreground/70">
          {formatRelativeTime(notification.timestamp)}
        </p>
      </div>
      {!notification.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />}
    </button>
  );
}
