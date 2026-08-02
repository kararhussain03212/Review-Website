"use client";

import { useRouter } from "next/navigation";
import {
  Building2,
  ChevronDown,
  CreditCard,
  LogOut,
  Settings,
  User,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { business } from "@/lib/dashboard/mock-business";
import { subscription } from "@/lib/dashboard/mock-subscription";
import { useAuthStore } from "@/lib/auth/store";

export function UserMenu() {
  const router = useRouter();
  const sessionUser = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const ownerName = sessionUser?.name ?? business.ownerName;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-muted">
        <Avatar size="sm">
          <AvatarFallback>{business.initials}</AvatarFallback>
        </Avatar>
        <div className="hidden flex-col leading-tight sm:flex">
          <span className="text-sm font-medium text-foreground">{business.name}</span>
          <span className="text-xs text-muted-foreground">{ownerName}</span>
        </div>
        <Badge variant="secondary" className="hidden lg:inline-flex">
          {subscription.tier}
        </Badge>
        <ChevronDown className="size-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">{ownerName}</span>
            <span className="text-xs text-muted-foreground">{business.name}</span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push("/dashboard/business-profile")}>
          <Building2 />
          Business Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/dashboard/subscription")}>
          <CreditCard />
          Subscription
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>
          <Settings />
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/dashboard/help")}>
          <User />
          Help Center
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => {
            logout();
            router.push("/");
          }}
        >
          <LogOut />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
