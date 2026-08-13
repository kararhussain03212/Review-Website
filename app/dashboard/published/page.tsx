"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PageTransition,
  staggerContainer,
} from "@/components/dashboard/page-transition";
import { ReviewCard } from "@/components/dashboard/review-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchReviews } from "@/lib/api/reviews";
import { CheckCircle2 } from "lucide-react";

export default function PublishedReviewsPage() {
  const [ratingFilter, setRatingFilter] = useState<string>("all");
  const { data: reviews = [], isPending } = useQuery({
    queryKey: ["reviews"],
    queryFn: fetchReviews,
  });

  const published = useMemo(
    () =>
      reviews
        .filter((r) => r.status === "published")
        .filter((r) => ratingFilter === "all" || String(r.rating) === ratingFilter),
    [reviews, ratingFilter]
  );

  return (
    <PageTransition>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Published Reviews
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Reviews live on your public profile, visible to future customers.
          </p>
        </div>
        <Select value={ratingFilter} onValueChange={(value) => setRatingFilter(value ?? "all")}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Rating" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ratings</SelectItem>
            {[5, 4, 3, 2, 1].map((r) => (
              <SelectItem key={r} value={String(r)}>
                {r} stars
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isPending ? (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-4 lg:grid-cols-2"
        >
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </motion.div>
      ) : published.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No published reviews yet"
          description="Approved reviews will show up here once they go live."
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-4 lg:grid-cols-2"
        >
          {published.map((review) => (
            <ReviewCard key={review.id} review={review} showActions />
          ))}
        </motion.div>
      )}
    </PageTransition>
  );
}
