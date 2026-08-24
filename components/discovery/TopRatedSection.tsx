"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { BusinessCard } from "@/components/public/BusinessCard";
import { searchPublicBusinesses } from "@/lib/api/public-businesses";

const TOP_RATED_LIMIT = 6;

interface TopRatedSectionProps {
  category: string;
  title: string;
  description: string;
  icon: LucideIcon;
  gradient: string;
}

export function TopRatedSection({ category, title, description, icon: Icon, gradient }: TopRatedSectionProps) {
  const { data, isPending, isError } = useQuery({
    queryKey: ["top-rated-businesses", category],
    queryFn: () => searchPublicBusinesses({ category, sort: "rating", limit: TOP_RATED_LIMIT }),
  });

  const businesses = data?.businesses ?? [];

  if (!isPending && !isError && businesses.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className={`relative mb-6 overflow-hidden rounded-3xl px-6 py-8 sm:px-10 sm:py-10 ${gradient}`}>
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full bg-white/10 blur-2xl"
        />
        <div className="relative flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white">
              <Icon className="size-6" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="font-heading text-xl font-semibold tracking-tight text-white sm:text-2xl">{title}</h2>
              <p className="mt-1 max-w-md text-sm text-white/80">{description}</p>
            </div>
          </div>
          <Link
            href={`/businesses?category=${encodeURIComponent(category)}&sort=rating`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/25"
          >
            View all
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      {isPending ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-3 overflow-hidden rounded-xl ring-1 ring-foreground/10">
              <Skeleton className="aspect-video w-full rounded-none" />
              <div className="flex flex-col gap-2 px-4 pb-4">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <RevealGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {businesses.map((business) => (
            <RevealItem key={business.slug}>
              <BusinessCard business={business} />
            </RevealItem>
          ))}
        </RevealGroup>
      )}
    </section>
  );
}
