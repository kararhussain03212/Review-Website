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

interface StatCardProps {
  label: string;
  value: number;
  format: "number" | "percent" | "rating";
  change: number;
  icon: LucideIcon;
  trend: TrendPoint[];
}

export function StatCard({ label, value, format, change, icon: Icon, trend }: StatCardProps) {
  const isPositive = change >= 0;

  return (
    <motion.div variants={staggerItem} whileHover={{ y: -2 }}>
      <Card className="h-full gap-3 transition-shadow hover:shadow-md">
        <CardHeader className="flex-row items-center justify-between">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-4" strokeWidth={2} />
          </span>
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
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="y"
                  stroke="var(--color-primary)"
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
