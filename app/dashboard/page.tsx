"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  MessageSquare,
  QrCode,
  ReplyAll,
  Smile,
  Star,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PageTransition,
  staggerContainer,
} from "@/components/dashboard/page-transition";
import { StatCard } from "@/components/dashboard/stat-card";
import { ChartCard } from "@/components/dashboard/chart-card";
import { ReviewsOverTimeChart } from "@/components/dashboard/charts/ReviewsOverTimeChart";
import { RatingDistributionChart } from "@/components/dashboard/charts/RatingDistributionChart";
import { QrScansChart } from "@/components/dashboard/charts/QrScansChart";
import { CustomerGrowthChart } from "@/components/dashboard/charts/CustomerGrowthChart";
import { MonthlyPerformanceChart } from "@/components/dashboard/charts/MonthlyPerformanceChart";
import { ReviewCard } from "@/components/dashboard/review-card";
import { QrCard } from "@/components/dashboard/qr-card";
import { BusinessCard } from "@/components/dashboard/business-card";
import { ActivityRow } from "@/components/dashboard/activity-item";
import { QuickActionsPanel } from "@/components/dashboard/quick-actions-panel";
import { RenewalWidget } from "@/components/dashboard/right-sidebar/RenewalWidget";
import { PublishingStatusCard } from "@/components/dashboard/PublishingStatusCard";
import { NotificationsWidget } from "@/components/dashboard/right-sidebar/NotificationsWidget";
import { LatestReviewsWidget } from "@/components/dashboard/right-sidebar/LatestReviewsWidget";
import { TipsWidget } from "@/components/dashboard/right-sidebar/TipsWidget";
import { useAuthStore } from "@/lib/auth/store";
import { fetchDashboard } from "@/lib/api/dashboard";
import { approveReview, rejectReview } from "@/lib/api/reviews";
import { fetchActivity } from "@/lib/api/activity";
import { ApiError } from "@/lib/api/client";
import type { Review } from "@/lib/dashboard/types";

const PAGE_SIZE = 4;

/** Flat placeholder sparkline — real day-by-day history needs the Analytics rollup job (not built yet). */
function flatTrend(value: number) {
  return Array.from({ length: 6 }, (_, i) => ({ x: `${i}`, y: value }));
}

export default function DashboardHomePage() {
  const sessionUser = useAuthStore((s) => s.user);
  const firstName = sessionUser?.name.split(" ")[0] ?? "there";
  const [page, setPage] = useState(0);
  const queryClient = useQueryClient();

  const {
    data: dashboard,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({ queryKey: ["dashboard"], queryFn: fetchDashboard });

  const { data: activity, isPending: activityPending } = useQuery({
    queryKey: ["activity"],
    queryFn: fetchActivity,
  });

  const approveMutation = useMutation({
    mutationFn: approveReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      toast.success("Review approved");
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not approve review"),
  });

  const rejectMutation = useMutation({
    mutationFn: rejectReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      toast.success("Review rejected");
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not reject review"),
  });

  const recentReviews: Review[] = useMemo(
    () =>
      (dashboard?.recentReviews ?? []).map((r) => ({
        id: r._id,
        customerName: r.customerName,
        customerInitials: r.customerInitials,
        rating: r.rating,
        text: r.text,
        date: r.date,
        status: r.status,
        location: r.location ?? "",
        reply: r.reply,
        imageUrl: r.imageUrl,
      })),
    [dashboard]
  );

  const pageCount = Math.max(1, Math.ceil(recentReviews.length / PAGE_SIZE));
  const visibleReviews = useMemo(
    () => recentReviews.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE),
    [recentReviews, page]
  );

  const statMetrics = dashboard
    ? [
        {
          id: "total-reviews",
          label: "Total Reviews",
          value: dashboard.statistics.totalReviews,
          format: "number" as const,
          change: 0,
          icon: MessageSquare,
          trend: flatTrend(dashboard.statistics.totalReviews),
          accent: "blue" as const,
        },
        {
          id: "pending-reviews",
          label: "Pending Reviews",
          value: dashboard.statistics.pendingReviews,
          format: "number" as const,
          change: 0,
          icon: Clock,
          trend: flatTrend(dashboard.statistics.pendingReviews),
          accent: "amber" as const,
        },
        {
          id: "published-reviews",
          label: "Published Reviews",
          value: dashboard.statistics.publishedReviews,
          format: "number" as const,
          change: 0,
          icon: CheckCircle2,
          trend: flatTrend(dashboard.statistics.publishedReviews),
          accent: "emerald" as const,
        },
        {
          id: "average-rating",
          label: "Average Rating",
          value: dashboard.statistics.averageRating,
          format: "rating" as const,
          change: 0,
          icon: Star,
          trend: flatTrend(dashboard.statistics.averageRating),
          accent: "violet" as const,
        },
        {
          id: "qr-scans",
          label: "QR Code Scans",
          value: dashboard.statistics.qrScans,
          format: "number" as const,
          change: 0,
          icon: QrCode,
          trend: flatTrend(dashboard.statistics.qrScans),
          accent: "cyan" as const,
        },
      ]
    : [];

  return (
    <PageTransition>
      <section className="relative flex flex-col gap-4 rounded-2xl border border-border bg-card px-6 py-6 lg:flex-row lg:items-center lg:justify-between">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
          style={{
            background:
              "radial-gradient(circle at top left, color-mix(in oklch, var(--color-chart-1) 15%, transparent), transparent 55%), " +
              "radial-gradient(circle at bottom right, color-mix(in oklch, var(--color-primary) 10%, transparent), transparent 50%)",
          }}
        />
        <div className="relative">
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Good morning, {firstName} 👋
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Welcome back to ReviewHub. Here&apos;s how{" "}
            <span className="font-medium text-foreground">{dashboard?.business.name ?? "your business"}</span> is
            doing today.
          </p>
        </div>
        <div className="relative flex flex-wrap gap-2">
          <Button nativeButton={false} render={<Link href="/dashboard/qr-codes" />}>
            <QrCode /> Generate QR Code
          </Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/dashboard/reviews" />}>
            <MessageSquare /> View Reviews
          </Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/dashboard/employees" />}>
            <UserPlus /> Add Employee
          </Button>
          <Button nativeButton={false} variant="outline" render={<Link href="/dashboard/business-profile" />}>
            <Building2 /> Edit Business
          </Button>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="flex min-w-0 flex-col gap-6">
          {isError ? (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-12 text-center">
              <AlertCircle className="size-8 text-destructive" strokeWidth={1.6} />
              <p className="text-sm font-medium text-foreground">Couldn&apos;t load your dashboard</p>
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
          ) : isPending ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {statMetrics.map((metric) => (
                <StatCard key={metric.id} {...metric} />
              ))}
            </motion.div>
          )}

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 gap-4 lg:grid-cols-2"
          >
            <ChartCard title="Reviews over time" description="Published vs. pending, last 7 months">
              <ReviewsOverTimeChart />
            </ChartCard>
            <ChartCard title="Rating distribution" description="All-time review breakdown">
              <RatingDistributionChart />
            </ChartCard>
            <ChartCard title="QR code scans" description="Last 7 months">
              <QrScansChart />
            </ChartCard>
            <ChartCard title="Customer growth" description="New vs. returning customers">
              <CustomerGrowthChart />
            </ChartCard>
            <ChartCard
              title="Monthly performance"
              description="Scans, reviews, and satisfaction side by side"
              className="lg:col-span-2"
            >
              <MonthlyPerformanceChart />
            </ChartCard>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
            <Card className="gap-4">
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>Recent reviews</CardTitle>
                <Button nativeButton={false} variant="ghost" size="sm" render={<Link href="/dashboard/reviews" />}>
                  View all
                </Button>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {isPending ? (
                  <div className="flex flex-col gap-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Skeleton key={i} className="h-20 w-full" />
                    ))}
                  </div>
                ) : recentReviews.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    No reviews yet — share your QR code to start collecting them.
                  </p>
                ) : (
                  <>
                    <motion.div
                      variants={staggerContainer}
                      initial="hidden"
                      animate="show"
                      className="flex flex-col gap-3"
                    >
                      {visibleReviews.map((review) => (
                        <ReviewCard
                          key={review.id}
                          review={review}
                          onApprove={(id) => approveMutation.mutate(id)}
                          onReject={(id) => rejectMutation.mutate(id)}
                        />
                      ))}
                    </motion.div>
                    <div className="flex items-center justify-between pt-1">
                      <p className="text-xs text-muted-foreground">
                        Page {page + 1} of {pageCount}
                      </p>
                      <div className="flex gap-1.5">
                        <Button
                          variant="outline"
                          size="icon-sm"
                          disabled={page === 0}
                          onClick={() => setPage((p) => Math.max(0, p - 1))}
                        >
                          <ChevronLeft className="size-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon-sm"
                          disabled={page >= pageCount - 1}
                          onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
                        >
                          <ChevronRight className="size-4" />
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <QrCard />
          </div>

          <div>
            <h2 className="mb-3 font-heading text-base font-semibold text-foreground">
              Business performance
            </h2>
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <BusinessCard
                label="Average Rating"
                value={dashboard ? `${dashboard.business.rating} / 5` : "—"}
                description="Across all locations"
                icon={Star}
                accent="violet"
              />
              <BusinessCard
                label="Total Visitors"
                value={dashboard ? dashboard.statistics.qrScans.toLocaleString() : "—"}
                description="Estimated from QR scans"
                icon={Users}
                accent="cyan"
              />
              <BusinessCard
                label="Active QR Codes"
                value={dashboard ? String(dashboard.statistics.activeQrCodes) : "—"}
                description="Currently live"
                icon={QrCode}
                accent="blue"
              />
              <BusinessCard
                label="Review Response Rate"
                value={dashboard ? `${dashboard.statistics.reviewResponseRate}%` : "—"}
                description="Reviews with a reply"
                icon={ReplyAll}
                accent="rose"
              />
              <BusinessCard
                label="Monthly Reviews"
                value={dashboard ? String(dashboard.statistics.monthlyReviews) : "—"}
                description="This month so far"
                icon={MessageSquare}
                accent="amber"
              />
              <BusinessCard
                label="Customer Satisfaction"
                value={dashboard ? `${dashboard.statistics.customerSatisfaction}%` : "—"}
                description="Reviews rated 4★ or higher"
                icon={Smile}
                accent="emerald"
              />
            </motion.div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent activity</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {activityPending ? (
                  Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)
                ) : activity && activity.length > 0 ? (
                  activity.slice(0, 6).map((item) => <ActivityRow key={item.id} item={item} />)
                ) : (
                  <p className="py-4 text-center text-sm text-muted-foreground">No recent activity yet.</p>
                )}
              </CardContent>
            </Card>

            <QuickActionsPanel />
          </div>
        </div>

        <div className="hidden flex-col gap-6 xl:flex">
          <PublishingStatusCard />
          <RenewalWidget />
          <NotificationsWidget />
          <LatestReviewsWidget />
          <TipsWidget />
        </div>
      </div>
    </PageTransition>
  );
}
