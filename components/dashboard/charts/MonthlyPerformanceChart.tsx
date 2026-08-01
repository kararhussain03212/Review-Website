"use client";

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { monthlyPerformance } from "@/lib/dashboard/mock-charts";
import { ChartTooltip } from "@/components/dashboard/charts/chart-tooltip";

export function MonthlyPerformanceChart() {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={monthlyPerformance} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
        <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" />
        <YAxis yAxisId="left" tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" />
        <YAxis yAxisId="right" orientation="right" tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--color-muted)" }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar yAxisId="left" dataKey="scans" name="QR Scans" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} />
        <Bar yAxisId="left" dataKey="reviews" name="Reviews" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
        <Line yAxisId="right" type="monotone" dataKey="satisfaction" name="Satisfaction %" stroke="var(--color-chart-5)" strokeWidth={2} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
