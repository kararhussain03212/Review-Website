"use client";

import { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AlertCircle } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageTransition } from "@/components/dashboard/page-transition";
import { DataTable } from "@/components/dashboard/data-table/data-table";
import { DataTableToolbar } from "@/components/dashboard/data-table/data-table-toolbar";
import { buildReviewsColumns } from "@/components/dashboard/data-table/columns/reviews-columns";
import { fetchReviews, approveReview, rejectReview } from "@/lib/api/reviews";
import { ApiError } from "@/lib/api/client";
import type { ReviewStatus } from "@/lib/dashboard/types";

type TabValue = "all" | ReviewStatus;

export default function ReviewsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const tab = (searchParams.get("tab") as TabValue) ?? "all";

  const {
    data: reviews,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["reviews"],
    queryFn: fetchReviews,
  });

  const approveMutation = useMutation({
    mutationFn: approveReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      toast.success("Review approved");
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not approve review"),
  });

  const rejectMutation = useMutation({
    mutationFn: rejectReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      toast.success("Review rejected");
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not reject review"),
  });

  const columns = useMemo(
    () =>
      buildReviewsColumns({
        onApprove: (id) => approveMutation.mutate(id),
        onReject: (id) => rejectMutation.mutate(id),
        onReplied: () => queryClient.invalidateQueries({ queryKey: ["reviews"] }),
      }),
    [approveMutation, rejectMutation, queryClient]
  );

  function setTab(value: TabValue) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") params.delete("tab");
    else params.set("tab", value);
    router.replace(`/dashboard/reviews${params.toString() ? `?${params}` : ""}`);
  }

  const filteredReviews = useMemo(
    () => (!reviews ? [] : tab === "all" ? reviews : reviews.filter((r) => r.status === tab)),
    [reviews, tab]
  );

  const counts = useMemo(
    () => ({
      all: reviews?.length ?? 0,
      pending: reviews?.filter((r) => r.status === "pending").length ?? 0,
      published: reviews?.filter((r) => r.status === "published").length ?? 0,
      rejected: reviews?.filter((r) => r.status === "rejected").length ?? 0,
    }),
    [reviews]
  );

  return (
    <PageTransition>
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
          Reviews
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage every review across all your locations in one place.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="sr-only">Review queue</CardTitle>
          <Tabs value={tab} onValueChange={(value) => setTab(value as TabValue)}>
            <TabsList>
              <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({counts.pending})</TabsTrigger>
              <TabsTrigger value="published">Published ({counts.published})</TabsTrigger>
              <TabsTrigger value="rejected">Rejected ({counts.rejected})</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          {isPending ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-12 text-center">
              <AlertCircle className="size-8 text-destructive" strokeWidth={1.6} />
              <p className="text-sm font-medium text-foreground">Couldn&apos;t load reviews</p>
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
          ) : (
            <DataTable
              columns={columns}
              data={filteredReviews}
              pageSize={8}
              emptyLabel="No reviews match your filters."
              toolbar={(table) => (
                <DataTableToolbar
                  table={table}
                  searchPlaceholder="Search by customer or review text..."
                  filters={[
                    {
                      columnId: "rating",
                      placeholder: "Ratings",
                      options: [5, 4, 3, 2, 1].map((r) => ({ label: `${r} stars`, value: String(r) })),
                    },
                    {
                      columnId: "date",
                      placeholder: "Date",
                      options: [
                        { label: "Last 7 days", value: "7" },
                        { label: "Last 30 days", value: "30" },
                        { label: "Last 90 days", value: "90" },
                      ],
                    },
                  ]}
                />
              )}
            />
          )}
        </CardContent>
      </Card>
    </PageTransition>
  );
}
