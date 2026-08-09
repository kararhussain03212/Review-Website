"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useQuery } from "@tanstack/react-query";
import { fetchAnalytics } from "@/lib/api/analytics";
import { formatShortDate } from "@/lib/dashboard/format";
import { ChartCardSkeleton } from "@/components/dashboard/chart-card-skeleton";
import { ChartEmptyState } from "@/components/dashboard/chart-empty-state";
import { ChartTooltip } from "@/components/dashboard/charts/chart-tooltip";

export function ReviewsOverTimeChart() {
  const { data, isPending } = useQuery({ queryKey: ["analytics", "30d"], queryFn: () => fetchAnalytics("30d") });

  if (isPending) return <ChartCardSkeleton />;

  const points = (data?.reviewsOverTime ?? []).map((p) => ({
    label: formatShortDate(p.date),
    published: p.reviewsPublished,
    pending: p.reviewsReceived - p.reviewsPublished,
  }));

  if (points.length === 0) return <ChartEmptyState />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={points} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
        <defs>
          <linearGradient id="published-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="pending-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-chart-3)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--color-chart-3)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" />
        <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" />
        <Tooltip content={<ChartTooltip />} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Area type="monotone" dataKey="published" name="Published" stroke="var(--color-chart-1)" strokeWidth={2} fill="url(#published-gradient)" />
        <Area type="monotone" dataKey="pending" name="Pending" stroke="var(--color-chart-3)" strokeWidth={2} fill="url(#pending-gradient)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
