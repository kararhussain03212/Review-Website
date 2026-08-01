"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/lib/dashboard/nav";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SidebarNavItemProps {
  item: NavItem;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function useIsNavItemActive(item: NavItem) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [basePath, query] = item.href.split("?");

  if (pathname !== basePath) return false;
  if (!query) return pathname === "/dashboard" ? true : true;

  const tabParam = new URLSearchParams(query).get("tab");
  return tabParam ? searchParams.get("tab") === tabParam : !searchParams.get("tab");
}

export function SidebarNavItem({ item, collapsed, onNavigate }: SidebarNavItemProps) {
  const isActive = useIsNavItemActive(item);
  const Icon = item.icon;

  const link = (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group/nav-item relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        collapsed ? "justify-center px-2" : "",
        isActive
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
      )}
    >
      {isActive && (
        <span className="absolute inset-y-1 left-0 w-0.5 rounded-full bg-sidebar-primary" />
      )}
      <Icon className="size-4 shrink-0" strokeWidth={2} />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );

  if (!collapsed) return link;

  return (
    <Tooltip>
      <TooltipTrigger render={link} />
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  );
}
