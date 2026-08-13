"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { staggerItem } from "@/components/dashboard/page-transition";
import { STAT_ACCENTS, type StatAccent } from "@/components/dashboard/stat-card";
import { cn } from "@/lib/utils";

interface BusinessCardProps {
  label: string;
  value: string;
  description: string;
  icon: LucideIcon;
  accent?: StatAccent;
}

export function BusinessCard({ label, value, description, icon: Icon, accent = "blue" }: BusinessCardProps) {
  return (
    <motion.div variants={staggerItem} whileHover={{ y: -2 }}>
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardContent className="flex items-start gap-3">
          <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", STAT_ACCENTS[accent])}>
            <Icon className="size-4" />
          </span>
          <div>
            <p className="text-lg font-semibold text-foreground">{value}</p>
            <p className="text-sm font-medium text-foreground/80">{label}</p>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
