"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Mail, Menu, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/dashboard/shell/ThemeToggle";
import { UserMenu } from "@/components/dashboard/shell/UserMenu";
import { NAV_ITEMS } from "@/lib/dashboard/nav";
import { useDashboardUIStore } from "@/lib/dashboard/store";
import { fetchNotifications, markNotificationRead } from "@/lib/api/notifications";
import { formatRelativeTime } from "@/lib/dashboard/format";
import { cn } from "@/lib/utils";

function usePageTitle() {
  const pathname = usePathname();
  const match = NAV_ITEMS.find((item) => item.href.split("?")[0] === pathname);
  return match?.label ?? "Dashboard";
}

export function Header() {
  const setMobileNavOpen = useDashboardUIStore((s) => s.setMobileNavOpen);
  const queryClient = useQueryClient();
  const title = usePageTitle();
  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications"],
    queryFn: fetchNotifications,
  });
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md md:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        aria-label="Open navigation"
        onClick={() => setMobileNavOpen(true)}
      >
        <Menu className="size-5" />
      </Button>

      <h1 className="hidden font-heading text-sm font-semibold text-foreground sm:block">
        {title}
      </h1>

      <div className="relative ml-auto hidden max-w-xs flex-1 sm:block">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search reviews, employees..."
          className="h-8 pl-8"
        />
      </div>

      <div className={cn("flex items-center gap-1", "ml-auto sm:ml-0")}>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon" aria-label="Messages" />
            }
          >
            <Mail className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <DropdownMenuLabel>Messages</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="flex flex-col items-center gap-1 px-3 py-6 text-center">
              <Mail className="size-5 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">
                No new messages yet.
              </p>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="Notifications"
                className="relative"
              />
            }
          >
            <Bell className="size-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex size-1.5 rounded-full bg-primary" />
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              Notifications
              {unreadCount > 0 && (
                <span className="text-xs font-normal text-muted-foreground">
                  {unreadCount} unread
                </span>
              )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="max-h-80 space-y-0.5 overflow-y-auto">
              {notifications.length === 0 && (
                <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                  You&apos;re all caught up.
                </p>
              )}
              {notifications.slice(0, 5).map((n) => (
                <div
                  key={n.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (!n.read) {
                      markNotificationRead(n.id).then(() =>
                        queryClient.invalidateQueries({ queryKey: ["notifications"] })
                      );
                    }
                  }}
                  className="flex items-start gap-2.5 rounded-md px-1.5 py-2 hover:bg-accent"
                >
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted">
                    <n.icon className="size-3.5 text-muted-foreground" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-foreground">
                      {n.title}
                    </p>
                    <p className="line-clamp-2 text-xs text-muted-foreground">
                      {n.description}
                    </p>
                    <p className="mt-0.5 text-[0.6875rem] text-muted-foreground/70">
                      {formatRelativeTime(n.timestamp)}
                    </p>
                  </div>
                  {!n.read && (
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  )}
                </div>
              ))}
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              render={<Link href="/dashboard/notifications" />}
              className="justify-center text-xs font-medium"
            >
              View all notifications
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <ThemeToggle />
        <Separator orientation="vertical" className="mx-1 h-6" />
        <UserMenu />
      </div>
    </header>
  );
}
