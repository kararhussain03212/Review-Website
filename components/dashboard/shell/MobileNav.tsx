"use client";

import { useQuery } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { NAV_ITEMS, NAV_SECTIONS } from "@/lib/dashboard/nav";
import { useDashboardUIStore } from "@/lib/dashboard/store";
import { fetchSubscription } from "@/lib/api/subscription";
import { SidebarNavItem } from "@/components/dashboard/shell/SidebarNavItem";

export function MobileNav() {
  const open = useDashboardUIStore((s) => s.mobileNavOpen);
  const setOpen = useDashboardUIStore((s) => s.setMobileNavOpen);
  const { data: subscription } = useQuery({ queryKey: ["subscription"], queryFn: fetchSubscription });

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="left" className="w-72 p-0">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="flex items-center gap-2">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="size-4" strokeWidth={2.2} />
            </span>
            ReviewHub
          </SheetTitle>
          {subscription && (
            <Badge variant="secondary" className="w-fit gap-1">
              {subscription.tier} plan
            </Badge>
          )}
        </SheetHeader>

        <nav className="flex-1 space-y-5 overflow-y-auto p-3">
          {NAV_SECTIONS.map((section) => {
            const items = NAV_ITEMS.filter((item) => item.section === section.id);
            return (
              <div key={section.id} className="space-y-1">
                <p className="px-3 text-[0.6875rem] font-semibold tracking-wider text-muted-foreground uppercase">
                  {section.label}
                </p>
                {items.map((item) => (
                  <SidebarNavItem
                    key={item.href}
                    item={item}
                    onNavigate={() => setOpen(false)}
                  />
                ))}
              </div>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
