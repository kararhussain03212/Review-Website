"use client";

import { motion } from "framer-motion";
import { TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CountUp } from "@/components/dashboard/count-up";
import { formatStatValue } from "@/lib/dashboard/format";
import { staggerItem } from "@/components/dashboard/page-transition";
import { cn } from "@/lib/utils";
import type { TrendPoint } from "@/lib/dashboard/types";

export const STAT_ACCENTS = {
  blue: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  emerald: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  violet: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  rose: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  cyan: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
} as const;

export type StatAccent = keyof typeof STAT_ACCENTS;

const ACCENT_STROKE: Record<StatAccent, string> = {
  blue: "#3b82f6",
  emerald: "#10b981",
  amber: "#f59e0b",
  violet: "#8b5cf6",
  rose: "#f43f5e",
  cyan: "#06b6d4",
};

interface StatCardProps {
  label: string;
  value: number;
  format: "number" | "percent" | "rating";
  change: number;
  icon: LucideIcon;
  trend: TrendPoint[];
  accent?: StatAccent;
}

export function StatCard({ label, value, format, change, icon: Icon, trend, accent = "blue" }: StatCardProps) {
  const isPositive = change >= 0;

  return (
    <motion.div variants={staggerItem} whileHover={{ y: -2 }}>
      <Card className="h-full gap-3 transition-shadow hover:shadow-md">
        <CardHeader className="flex-row items-center justify-between">
          <span className={cn("flex size-9 items-center justify-center rounded-lg", STAT_ACCENTS[accent])}>
            <Icon className="size-4" strokeWidth={2} />
          </span>
          {change !== 0 && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium",
                isPositive
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-red-500/10 text-red-600 dark:text-red-400"
              )}
            >
              {isPositive ? (
                <TrendingUp className="size-3" />
              ) : (
                <TrendingDown className="size-3" />
              )}
              {Math.abs(change)}%
            </span>
          )}
        </CardHeader>
        <CardContent className="flex flex-1 flex-col justify-between gap-2">
          <div>
            <p className="text-2xl font-semibold tracking-tight text-foreground">
              <CountUp value={value} format={(v) => formatStatValue(v, format)} />
            </p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
          <div className="h-10 -mx-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id={`spark-${label}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={ACCENT_STROKE[accent]} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={ACCENT_STROKE[accent]} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="y"
                  stroke={ACCENT_STROKE[accent]}
                  strokeWidth={1.5}
                  fill={`url(#spark-${label})`}
                  isAnimationActive
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
