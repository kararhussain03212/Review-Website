"use client";

import { useState } from "react";
import { CheckCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/dashboard/empty-state";
import { NotificationRow } from "@/components/dashboard/notification-item";
import { PageTransition } from "@/components/dashboard/page-transition";
import { notifications as mockNotifications } from "@/lib/dashboard/mock-notifications";
import { Bell } from "lucide-react";
import type { NotificationItem } from "@/lib/dashboard/types";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>(mockNotifications);
  const unreadCount = notifications.filter((n) => !n.read).length;

  function toggleRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  return (
    <PageTransition>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} unread notifications` : "You're all caught up"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={markAllRead} disabled={unreadCount === 0}>
          <CheckCheck /> Mark all as read
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="sr-only">All notifications</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          {notifications.length === 0 ? (
            <EmptyState icon={Bell} title="No notifications" description="You'll see updates here as they happen." />
          ) : (
            notifications.map((notification) => (
              <NotificationRow
                key={notification.id}
                notification={notification}
                onToggleRead={toggleRead}
              />
            ))
          )}
        </CardContent>
      </Card>
    </PageTransition>
  );
}
