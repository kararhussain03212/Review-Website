"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageTransition } from "@/components/dashboard/page-transition";
import { DataTable } from "@/components/dashboard/data-table/data-table";
import { DataTableToolbar } from "@/components/dashboard/data-table/data-table-toolbar";
import { buildReviewsColumns } from "@/components/dashboard/data-table/columns/reviews-columns";
import { reviews as mockReviews } from "@/lib/dashboard/mock-reviews";
import type { Review, ReviewStatus } from "@/lib/dashboard/types";

type TabValue = "all" | ReviewStatus;

export default function ReviewsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = (searchParams.get("tab") as TabValue) ?? "all";

  const [reviews, setReviews] = useState<Review[]>(mockReviews);

  const columns = useMemo(
    () =>
      buildReviewsColumns({
        onApprove: (id) => updateStatus(id, "published"),
        onReject: (id) => updateStatus(id, "rejected"),
      }),
    []
  );

  function updateStatus(id: string, status: ReviewStatus) {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    toast.success(status === "published" ? "Review approved" : "Review rejected");
  }

  function setTab(value: TabValue) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") params.delete("tab");
    else params.set("tab", value);
    router.replace(`/dashboard/reviews${params.toString() ? `?${params}` : ""}`);
  }

  const filteredReviews = useMemo(
    () => (tab === "all" ? reviews : reviews.filter((r) => r.status === tab)),
    [reviews, tab]
  );

  const counts = useMemo(
    () => ({
      all: reviews.length,
      pending: reviews.filter((r) => r.status === "pending").length,
      published: reviews.filter((r) => r.status === "published").length,
      rejected: reviews.filter((r) => r.status === "rejected").length,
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
        </CardContent>
      </Card>
    </PageTransition>
  );
}
