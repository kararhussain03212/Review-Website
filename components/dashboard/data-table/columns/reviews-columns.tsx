"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Check, MoreHorizontal, X } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StarRating } from "@/components/dashboard/star-rating";
import { ReviewReplyDialog } from "@/components/dashboard/review-reply-dialog";
import { formatDate, daysSince } from "@/lib/dashboard/format";
import type { Review } from "@/lib/dashboard/types";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<Review["status"], string> = {
  published: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  pending: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  rejected: "bg-red-500/10 text-red-600 dark:text-red-400",
};

interface ReviewsColumnsOptions {
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onReplied?: () => void;
}

const exactFilter = <T,>(row: { getValue: (id: string) => T }, columnId: string, filterValue: string) =>
  filterValue === undefined || String(row.getValue(columnId)) === filterValue;

export function buildReviewsColumns({
  onApprove,
  onReject,
  onReplied,
}: ReviewsColumnsOptions = {}): ColumnDef<Review>[] {
  return [
    {
      accessorKey: "customerName",
      header: "Customer",
      cell: ({ row }) => (
        <div className="flex items-center gap-2.5">
          <Avatar size="sm">
            <AvatarFallback>{row.original.customerInitials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {row.original.customerName}
            </p>
            <p className="text-xs text-muted-foreground">{row.original.location}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "rating",
      header: "Rating",
      filterFn: exactFilter,
      cell: ({ row }) => <StarRating rating={row.original.rating} />,
    },
    {
      accessorKey: "text",
      header: "Review",
      enableSorting: false,
      cell: ({ row }) => (
        <p className="line-clamp-2 max-w-sm text-sm text-muted-foreground">{row.original.text}</p>
      ),
    },
    {
      accessorKey: "date",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Date
          <ArrowUpDown className="size-3.5" />
        </Button>
      ),
      filterFn: (row, columnId, filterValue) =>
        filterValue === undefined || daysSince(row.getValue(columnId)) <= Number(filterValue),
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">{formatDate(row.original.date)}</span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      filterFn: exactFilter,
      cell: ({ row }) => (
        <Badge variant="outline" className={cn("capitalize", STATUS_STYLES[row.original.status])}>
          {row.original.status}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row }) => {
        const review = row.original;
        return (
          <div className="flex items-center justify-end gap-1">
            <ReviewReplyDialog review={review} compact onReplied={onReplied} />
            {review.status === "pending" && (
              <>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-emerald-600 dark:text-emerald-400"
                  aria-label="Approve"
                  onClick={() => onApprove?.(review.id)}
                >
                  <Check className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-red-600 dark:text-red-400"
                  aria-label="Reject"
                  onClick={() => onReject?.(review.id)}
                >
                  <X className="size-4" />
                </Button>
              </>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" size="icon-sm" aria-label="More actions" />}
              >
                <MoreHorizontal className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {review.status !== "published" && (
                  <DropdownMenuItem onClick={() => onApprove?.(review.id)}>
                    Mark as published
                  </DropdownMenuItem>
                )}
                {review.status !== "rejected" && (
                  <DropdownMenuItem variant="destructive" onClick={() => onReject?.(review.id)}>
                    Reject
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];
}
