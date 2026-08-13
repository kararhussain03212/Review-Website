"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchDashboard } from "@/lib/api/dashboard";
import {
  Bar,
  CartesianGrid,
  BarChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartTooltip } from "@/components/dashboard/charts/chart-tooltip";

export function MonthlyPerformanceChart() {
  const { data: dashboard } = useQuery({ queryKey: ["dashboard"], queryFn: fetchDashboard });

  const data = dashboard ? [
    {
      label: "Stats",
      scans: dashboard.statistics.qrScans,
      reviews: dashboard.statistics.totalReviews,
      published: dashboard.statistics.publishedReviews,
    }
  ] : [];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
        <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" />
        <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--color-muted)" }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="scans" name="QR Scans" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} />
        <Bar dataKey="reviews" name="Total Reviews" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
        <Bar dataKey="published" name="Published" fill="var(--color-chart-3)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
