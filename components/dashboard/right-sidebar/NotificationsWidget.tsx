"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchNotifications } from "@/lib/api/notifications";
import { formatRelativeTime } from "@/lib/dashboard/format";

export function NotificationsWidget() {
  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications"],
    queryFn: fetchNotifications,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="size-4 text-muted-foreground" />
          Notifications
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {notifications.length === 0 ? (
          <p className="text-xs text-muted-foreground">You&apos;re all caught up.</p>
        ) : (
          notifications.slice(0, 3).map((n) => (
            <div key={n.id} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted">
                <n.icon className="size-3.5 text-muted-foreground" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-foreground">{n.title}</p>
                <p className="text-xs text-muted-foreground/70">{formatRelativeTime(n.timestamp)}</p>
              </div>
            </div>
          ))
        )}
        <Link
          href="/dashboard/notifications"
          className="text-center text-xs font-medium text-primary hover:underline"
        >
          View all
        </Link>
      </CardContent>
    </Card>
  );
}
