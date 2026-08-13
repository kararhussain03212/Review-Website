"use client";

import { motion } from "framer-motion";
import { ChevronsLeft, ChevronsRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { NAV_ITEMS, NAV_SECTIONS } from "@/lib/dashboard/nav";
import { useDashboardUIStore } from "@/lib/dashboard/store";
import { fetchSubscription } from "@/lib/api/subscription";
import { SidebarNavItem } from "@/components/dashboard/shell/SidebarNavItem";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const collapsed = useDashboardUIStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useDashboardUIStore((s) => s.toggleSidebar);
  const { data: subscription } = useQuery({ queryKey: ["subscription"], queryFn: fetchSubscription });

  return (
    <motion.aside
      animate={{ width: collapsed ? 76 : 260 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex"
    >
      <div
        className={cn(
          "flex h-14 items-center gap-2 px-4",
          collapsed && "justify-center px-0"
        )}
      >
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Sparkles className="size-4" strokeWidth={2.2} />
          </span>
          {!collapsed && (
            <span className="font-heading text-sm font-semibold tracking-tight">
              ReviewHub
            </span>
          )}
        </Link>
      </div>

      {!collapsed && subscription && (
        <div className="px-4 pb-3">
          <Badge variant="secondary" className="gap-1">
            {subscription.tier} plan
          </Badge>
        </div>
      )}

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-2">
        {NAV_SECTIONS.map((section) => {
          const items = NAV_ITEMS.filter((item) => item.section === section.id);
          return (
            <div key={section.id} className="space-y-1">
              {!collapsed && (
                <p className="px-3 text-[0.6875rem] font-semibold tracking-wider text-sidebar-foreground/40 uppercase">
                  {section.label}
                </p>
              )}
              {items.map((item) => (
                <SidebarNavItem key={item.href} item={item} collapsed={collapsed} />
              ))}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleSidebar}
          className={cn(
            "w-full text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
            collapsed && "justify-center"
          )}
        >
          {collapsed ? (
            <ChevronsRight className="size-4" />
          ) : (
            <>
              <ChevronsLeft className="size-4" />
              Collapse
            </>
          )}
        </Button>
      </div>
    </motion.aside>
  );
}
