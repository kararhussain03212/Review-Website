"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  QrCode,
  Repeat2,
  ReplyAll,
  Smile,
  Star,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { NotificationsWidget } from "@/components/dashboard/right-sidebar/NotificationsWidget";
import { LatestReviewsWidget } from "@/components/dashboard/right-sidebar/LatestReviewsWidget";
import { TipsWidget } from "@/components/dashboard/right-sidebar/TipsWidget";
import { statMetrics } from "@/lib/dashboard/mock-stats";
import { reviews as mockReviews } from "@/lib/dashboard/mock-reviews";
import { activity } from "@/lib/dashboard/mock-activity";
import { business } from "@/lib/dashboard/mock-business";
import { useAuthStore } from "@/lib/auth/store";
import type { Review } from "@/lib/dashboard/types";

const PAGE_SIZE = 4;

export default function DashboardHomePage() {
  const sessionUser = useAuthStore((s) => s.user);
  const firstName = sessionUser?.name.split(" ")[0] ?? business.ownerName.split(" ")[0];
  const [reviews, setReviews] = useState<Review[]>(
    () => [...mockReviews].sort((a, b) => (a.date < b.date ? 1 : -1))
  );
  const [page, setPage] = useState(0);

  const pageCount = Math.ceil(reviews.length / PAGE_SIZE);
  const visibleReviews = useMemo(
    () => reviews.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE),
    [reviews, page]
  );

  function updateStatus(id: string, status: Review["status"]) {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    toast.success(status === "published" ? "Review approved" : "Review rejected");
  }

  return (
    <PageTransition>
      <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Good morning, {firstName} 👋
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome back to ReviewHub. Here&apos;s how {business.name} is doing today.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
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
                      onApprove={(id) => updateStatus(id, "published")}
                      onReject={(id) => updateStatus(id, "rejected")}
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
              <BusinessCard label="Average Rating" value="4.7 / 5" description="Across all locations" icon={Star} />
              <BusinessCard label="Total Visitors" value="18,204" description="Estimated from QR scans" icon={Users} />
              <BusinessCard label="Returning Customers" value="38%" description="Scanned more than once" icon={Repeat2} />
              <BusinessCard label="Review Response Rate" value="92%" description="Replied within 24 hours" icon={ReplyAll} />
              <BusinessCard label="Monthly Reviews" value="166" description="This month so far" icon={MessageSquare} />
              <BusinessCard label="Customer Satisfaction" value="94%" description="Based on reply sentiment" icon={Smile} />
            </motion.div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent activity</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {activity.slice(0, 6).map((item) => (
                  <ActivityRow key={item.id} item={item} />
                ))}
              </CardContent>
            </Card>

            <QuickActionsPanel />
          </div>
        </div>

        <div className="hidden flex-col gap-6 xl:flex">
          <RenewalWidget />
          <NotificationsWidget />
          <LatestReviewsWidget />
          <TipsWidget />
        </div>
      </div>
    </PageTransition>
  );
}
