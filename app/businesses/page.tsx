"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Store } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PublicHeader } from "@/components/public/PublicHeader";
import { BusinessCard } from "@/components/public/BusinessCard";
import { searchPublicBusinesses, type PublicBusinessSearchParams } from "@/lib/api/public-businesses";
import { BUSINESS_CATEGORIES } from "@/lib/onboarding/schema";

const RATING_OPTIONS = [
  { label: "Any Rating", value: "any" },
  { label: "3.0+", value: "3" },
  { label: "4.0+", value: "4" },
  { label: "4.5+", value: "4.5" },
];

const SORT_OPTIONS: { label: string; value: PublicBusinessSearchParams["sort"] }[] = [
  { label: "Highest Rated", value: "rating" },
  { label: "Most Reviewed", value: "reviews" },
  { label: "Newest", value: "newest" },
  { label: "A–Z", value: "az" },
];

export default function BusinessDirectoryPage() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [city, setCity] = useState("");
  const [rating, setRating] = useState("any");
  const [sort, setSort] = useState<PublicBusinessSearchParams["sort"]>("rating");

  const { data, isPending, isError } = useQuery({
    queryKey: ["public-businesses", q, category, city, rating, sort],
    queryFn: () =>
      searchPublicBusinesses({
        q: q || undefined,
        category: category === "all" ? undefined : category,
        city: city || undefined,
        rating: rating === "any" ? undefined : Number(rating),
        sort,
      }),
  });

  return (
    <div className="min-h-dvh bg-background">
      <PublicHeader />

      <section className="border-b border-border bg-muted/30 px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Find great local businesses
          </h1>
          <p className="mt-2 text-muted-foreground">Read real reviews from real customers.</p>

          <div className="relative mx-auto mt-6 max-w-xl">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search businesses, restaurants, salons, hotels..."
              className="h-11 pl-9"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap gap-3">
          <Select value={category} onValueChange={(v) => setCategory(v ?? "all")}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {BUSINESS_CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City"
            className="h-9 w-40"
          />

          <Select value={rating} onValueChange={(v) => setRating(v ?? "any")}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Rating" />
            </SelectTrigger>
            <SelectContent>
              {RATING_OPTIONS.map((r) => (
                <SelectItem key={r.value} value={r.value}>
                  {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sort} onValueChange={(v) => setSort((v as PublicBusinessSearchParams["sort"]) ?? "rating")}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((s) => (
                <SelectItem key={s.value} value={s.value!}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isPending ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-64 w-full" />
            ))}
          </div>
        ) : isError ? (
          <EmptyState icon={Store} title="Couldn't load businesses" description="Please try again shortly." />
        ) : data && data.businesses.length === 0 ? (
          <EmptyState icon={Store} title="No businesses found" description="Try another search or category." />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data?.businesses.map((b) => (
              <BusinessCard key={b.slug} business={b} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
