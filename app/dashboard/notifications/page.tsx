"use client";

import { AlertCircle, Bell, CheckCheck } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/dashboard/empty-state";
import { NotificationRow } from "@/components/dashboard/notification-item";
import { PageTransition } from "@/components/dashboard/page-transition";
import { fetchNotifications, markAllNotificationsRead, markNotificationRead } from "@/lib/api/notifications";
import { ApiError } from "@/lib/api/client";

export default function NotificationsPage() {
  const queryClient = useQueryClient();

  const { data: notifications, isPending, isError, error, refetch } = useQuery({
    queryKey: ["notifications"],
    queryFn: fetchNotifications,
  });

  const markReadMutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not update notification"),
  });

  const markAllReadMutation = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not update notifications"),
  });

  const unreadCount = notifications?.filter((n) => !n.read).length ?? 0;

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
        <Button
          variant="outline"
          size="sm"
          onClick={() => markAllReadMutation.mutate()}
          disabled={unreadCount === 0 || markAllReadMutation.isPending}
        >
          <CheckCheck /> Mark all as read
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="sr-only">All notifications</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          {isPending ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-12 text-center">
              <AlertCircle className="size-8 text-destructive" strokeWidth={1.6} />
              <p className="text-sm font-medium text-foreground">Couldn&apos;t load notifications</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                {error instanceof ApiError ? error.message : "Something went wrong. Please try again."}
              </p>
              <button
                onClick={() => refetch()}
                className="text-sm font-medium text-foreground underline underline-offset-2"
              >
                Try again
              </button>
            </div>
          ) : notifications && notifications.length === 0 ? (
            <EmptyState icon={Bell} title="No notifications" description="You'll see updates here as they happen." />
          ) : (
            notifications?.map((notification) => (
              <NotificationRow
                key={notification.id}
                notification={notification}
                onToggleRead={(id) => {
                  if (!notification.read) markReadMutation.mutate(id);
                }}
              />
            ))
          )}
        </CardContent>
      </Card>
    </PageTransition>
  );
}
