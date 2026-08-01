"use client";

import { motion } from "framer-motion";
import { Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { Clock, Repeat2, Smile, Radar } from "lucide-react";
import {
  PageTransition,
  staggerContainer,
} from "@/components/dashboard/page-transition";
import { ChartCard } from "@/components/dashboard/chart-card";
import { ChartTooltip } from "@/components/dashboard/charts/chart-tooltip";
import { BusinessCard } from "@/components/dashboard/business-card";
import { responseTimeTrend, trafficSource, sentimentBreakdown } from "@/lib/dashboard/mock-charts";

const PIE_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
];

export default function AnalyticsPage() {
  return (
    <PageTransition>
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Deeper insight into response times, traffic, and sentiment.
        </p>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <BusinessCard label="Avg. Response Time" value="2.8h" description="Down from 6.2h in Jan" icon={Clock} />
        <BusinessCard label="Top Traffic Source" value="Table QR" description="46% of all scans" icon={Radar} />
        <BusinessCard label="Positive Sentiment" value="78%" description="Of all published reviews" icon={Smile} />
        <BusinessCard label="Repeat Scan Rate" value="38%" description="Customers scanning again" icon={Repeat2} />
      </motion.div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-4 lg:grid-cols-2"
      >
        <ChartCard title="Response time trend" description="Average hours to reply, last 7 months">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={responseTimeTrend} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
              <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" />
              <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" />
              <Tooltip content={<ChartTooltip />} />
              <Line type="monotone" dataKey="hours" name="Hours" stroke="var(--color-chart-5)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Traffic sources" description="Where your QR scans come from">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip content={<ChartTooltip />} />
              <Pie
                data={trafficSource}
                dataKey="value"
                nameKey="label"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={2}
              >
                {trafficSource.map((entry, index) => (
                  <Cell key={entry.label} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Review sentiment"
          description="Positive, neutral, and negative share"
          className="lg:col-span-2"
          height={220}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip content={<ChartTooltip />} />
              <Pie
                data={sentimentBreakdown}
                dataKey="value"
                nameKey="label"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={(entry) => `${entry.name} ${entry.value}%`}
              >
                {sentimentBreakdown.map((entry, index) => (
                  <Cell
                    key={entry.label}
                    fill={
                      index === 0
                        ? "var(--color-chart-1)"
                        : index === 1
                          ? "var(--color-chart-3)"
                          : "var(--color-destructive)"
                    }
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </motion.div>
    </PageTransition>
  );
}
