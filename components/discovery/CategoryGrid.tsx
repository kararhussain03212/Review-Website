"use client";

import { motion } from "framer-motion";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { getCategoryIcon } from "@/lib/discovery/categories";
import { BUSINESS_CATEGORIES } from "@/lib/onboarding/schema";
import { cn } from "@/lib/utils";

interface CategoryGridProps {
  activeCategory?: string;
  onSelect: (category: string) => void;
}

export function CategoryGrid({ activeCategory, onSelect }: CategoryGridProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h2 className="mb-6 font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
        Explore Popular Categories
      </h2>

      <RevealGroup className="flex gap-3 overflow-x-auto pb-2 sm:gap-4 md:grid md:grid-cols-4 md:overflow-visible lg:grid-cols-7">
        {BUSINESS_CATEGORIES.map((category) => {
          const Icon = getCategoryIcon(category);
          const isActive = activeCategory === category;
          return (
            <RevealItem key={category} className="shrink-0 md:shrink">
              <motion.button
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onSelect(category)}
                aria-pressed={isActive}
                className={cn(
                  "flex w-28 flex-col items-center gap-2.5 rounded-2xl border px-3 py-5 text-center transition-colors sm:w-full",
                  isActive
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background text-foreground hover:border-primary/50 hover:bg-muted/50"
                )}
              >
                <span
                  className={cn(
                    "flex size-11 items-center justify-center rounded-full",
                    isActive ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                  )}
                >
                  <Icon className="size-5" strokeWidth={1.5} />
                </span>
                <span className="text-xs font-medium">{category}</span>
              </motion.button>
            </RevealItem>
          );
        })}
      </RevealGroup>
    </section>
  );
}
