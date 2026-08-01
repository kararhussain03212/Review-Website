"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, ShieldOff, UserCheck } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDate } from "@/lib/dashboard/format";
import type { Employee } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<Employee["status"], string> = {
  active: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  invited: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  suspended: "bg-red-500/10 text-red-600 dark:text-red-400",
};

export function buildEmployeesColumns(
  onToggleStatus?: (id: string) => void
): ColumnDef<Employee>[] {
  return [
    {
      accessorKey: "name",
      header: "Employee",
      cell: ({ row }) => (
        <div className="flex items-center gap-2.5">
          <Avatar size="sm">
            <AvatarFallback>{row.original.initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{row.original.name}</p>
            <p className="text-xs text-muted-foreground">{row.original.email}</p>
          </div>
        </div>
      ),
    },
    { accessorKey: "role", header: "Role" },
    {
      accessorKey: "reviewsHandled",
      header: "Reviews handled",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">{row.original.reviewsHandled}</span>
      ),
    },
    {
      accessorKey: "joinedDate",
      header: "Joined",
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">{formatDate(row.original.joinedDate)}</span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      filterFn: (row, columnId, filterValue) =>
        filterValue === undefined || row.getValue(columnId) === filterValue,
      cell: ({ row }) => (
        <Badge variant="outline" className={cn("capitalize", STATUS_STYLES[row.original.status])}>
          {row.original.status}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" size="icon-sm" aria-label="More actions" />}
            >
              <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {row.original.status !== "active" ? (
                <DropdownMenuItem onClick={() => onToggleStatus?.(row.original.id)}>
                  <UserCheck /> Activate
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem variant="destructive" onClick={() => onToggleStatus?.(row.original.id)}>
                  <ShieldOff /> Suspend
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];
}
