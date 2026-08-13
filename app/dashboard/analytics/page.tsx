"use client";

import { motion } from "framer-motion";
import { Bar, BarChart, ResponsiveContainer, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { AlertCircle, TrendingUp, QrCode } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import {
  PageTransition,
  staggerContainer,
  staggerItem,
} from "@/components/dashboard/page-transition";
import { ChartCard } from "@/components/dashboard/chart-card";
import { ChartCardSkeleton } from "@/components/dashboard/skeletons/chart-card-skeleton";
import { StatCardSkeleton } from "@/components/dashboard/skeletons/stat-card-skeleton";
import { ChartTooltip } from "@/components/dashboard/charts/chart-tooltip";
import { BusinessCard } from "@/components/dashboard/business-card";
import { fetchDashboard } from "@/lib/api/dashboard";
import { fetchQrScanTrend } from "@/lib/api/qr-codes";
import { formatNumber } from "@/lib/dashboard/format";
import { ApiError } from "@/lib/api/client";

export default function AnalyticsPage() {
  const {
    data: dashboard,
    isPending: dashboardPending,
    isError: dashboardError,
    error: dashboardErrorObj,
    refetch: refetchDashboard,
  } = useQuery({ queryKey: ["dashboard"], queryFn: fetchDashboard });
  const { data: scanTrend, isPending: trendPending } = useQuery({
    queryKey: ["qr-scan-trend"],
    queryFn: fetchQrScanTrend,
  });

  const stats = dashboard?.statistics ?? {
    totalReviews: 0,
    publishedReviews: 0,
    averageRating: 0,
    qrScans: 0,
  };

  const sevenDayScans = scanTrend?.reduce((sum, day) => sum + day.scans, 0) ?? 0;
  const publishRate = stats.totalReviews > 0 ? Math.round((stats.publishedReviews / stats.totalReviews) * 100) : 0;

  return (
    <PageTransition>
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track your QR code scans, reviews, and ratings.
        </p>
      </div>

      {dashboardError ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-12 text-center">
          <AlertCircle className="size-8 text-destructive" strokeWidth={1.6} />
          <p className="text-sm font-medium text-foreground">Couldn&apos;t load your analytics</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            {dashboardErrorObj instanceof ApiError ? dashboardErrorObj.message : "Something went wrong. Please try again."}
          </p>
          <button
            onClick={() => refetchDashboard()}
            className="text-sm font-medium text-foreground underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      ) : dashboardPending ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <motion.div variants={staggerItem}>
            <BusinessCard label="Total Scans (all time)" value={formatNumber(stats.qrScans)} description="QR code scans" icon={QrCode} accent="blue" />
          </motion.div>
          <motion.div variants={staggerItem}>
            <BusinessCard label="Scans (this week)" value={formatNumber(sevenDayScans)} description="Monday to today" icon={TrendingUp} accent="cyan" />
          </motion.div>
          <motion.div variants={staggerItem}>
            <BusinessCard label="Total Reviews" value={formatNumber(stats.totalReviews)} description="Received from customers" icon={TrendingUp} accent="emerald" />
          </motion.div>
          <motion.div variants={staggerItem}>
            <BusinessCard label="Average Rating" value={stats.averageRating.toFixed(1)} description={`From ${stats.publishedReviews} published`} icon={TrendingUp} accent="violet" />
          </motion.div>
        </motion.div>
      )}

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-4 lg:grid-cols-2"
      >
        {trendPending ? (
          <ChartCardSkeleton height={220} />
        ) : (
          <ChartCard title="QR scan trend" description="Scans this week (Mon–Sun)" height={220}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scanTrend ?? []} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" />
                <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--color-muted)" }} />
                <Bar dataKey="scans" name="Scans" fill="var(--color-chart-2)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {dashboardPending ? (
          <ChartCardSkeleton height={220} />
        ) : (
          <ChartCard title="Review stats" description="How reviews are performing" height={220}>
            <div className="flex h-full flex-col justify-center gap-6 p-4">
              <div>
                <p className="text-sm text-muted-foreground">Publish rate</p>
                <p className="text-3xl font-semibold text-foreground">{publishRate}%</p>
                <p className="text-xs text-muted-foreground">{stats.publishedReviews} of {stats.totalReviews} published</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Average rating</p>
                <p className="text-3xl font-semibold text-foreground">{stats.averageRating.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">From published reviews</p>
              </div>
            </div>
          </ChartCard>
        )}
      </motion.div>
    </PageTransition>
  );
}
