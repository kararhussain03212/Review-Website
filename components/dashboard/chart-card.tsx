"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { staggerItem } from "@/components/dashboard/page-transition";
import { cn } from "@/lib/utils";

interface ChartCardProps {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  height?: number;
  className?: string;
}

export function ChartCard({ title, description, action, children, height = 260, className }: ChartCardProps) {
  return (
    <motion.div variants={staggerItem} className={cn("h-full", className)}>
      <Card className="h-full gap-4">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
          {action && <CardAction>{action}</CardAction>}
        </CardHeader>
        <CardContent style={{ height }}>{children}</CardContent>
      </Card>
    </motion.div>
  );
}
