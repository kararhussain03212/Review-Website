"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { staggerItem } from "@/components/dashboard/page-transition";

interface BusinessCardProps {
  label: string;
  value: string;
  description: string;
  icon: LucideIcon;
}

export function BusinessCard({ label, value, description, icon: Icon }: BusinessCardProps) {
  return (
    <motion.div variants={staggerItem} whileHover={{ y: -2 }}>
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardContent className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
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
