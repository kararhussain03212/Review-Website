"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useQuery } from "@tanstack/react-query";
import { fetchAnalytics } from "@/lib/api/analytics";
import { ChartCardSkeleton } from "@/components/dashboard/chart-card-skeleton";
import { ChartEmptyState } from "@/components/dashboard/chart-empty-state";
import { ChartTooltip } from "@/components/dashboard/charts/chart-tooltip";

const COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

export function RatingDistributionChart() {
  const { data, isPending } = useQuery({ queryKey: ["analytics", "30d"], queryFn: () => fetchAnalytics("30d") });

  if (isPending) return <ChartCardSkeleton />;

  const dist = data?.ratingDistribution;
  const points = dist
    ? (["5", "4", "3", "2", "1"] as const).map((k) => ({ label: `${k} stars`, count: dist[k] }))
    : [];
  const hasData = points.some((p) => p.count > 0);

  if (!hasData) return <ChartEmptyState />;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={points} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
        <CartesianGrid horizontal={false} stroke="var(--color-border)" strokeDasharray="3 3" />
        <XAxis type="number" tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" />
        <YAxis
          type="category"
          dataKey="label"
          tickLine={false}
          axisLine={false}
          width={56}
          fontSize={12}
          stroke="var(--color-muted-foreground)"
        />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--color-muted)" }} />
        <Bar dataKey="count" name="Reviews" radius={[0, 6, 6, 0]}>
          {points.map((entry, index) => (
            <Cell key={entry.label} fill={COLORS[index % COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
