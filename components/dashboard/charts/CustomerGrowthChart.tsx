"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchQrScanTrend } from "@/lib/api/qr-codes";
import {
  CartesianGrid,
  Legend,
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartTooltip } from "@/components/dashboard/charts/chart-tooltip";

export function CustomerGrowthChart() {
  const { data: scanTrend } = useQuery({ queryKey: ["qr-scan-trend"], queryFn: fetchQrScanTrend });

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={scanTrend ?? []} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
        <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" />
        <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} />
        <Bar dataKey="scans" name="Scans" fill="var(--color-chart-1)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
