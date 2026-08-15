"use client";

import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Cross,
  Dumbbell,
  GraduationCap,
  Hotel,
  Laptop,
  Pill,
  Scissors,
  Search,
  ShoppingBag,
  Store,
  Stethoscope,
  UtensilsCrossed,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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

const CATEGORY_ICONS: Record<string, typeof Store> = {
  Restaurant: UtensilsCrossed,
  Cafe: Coffee,
  Hotel: Hotel,
  "Retail Store": Store,
  "Clothing Store": ShoppingBag,
  Pharmacy: Pill,
  Salon: Scissors,
  Gym: Dumbbell,
  Hospital: Cross,
  Clinic: Stethoscope,
  "Electronics Store": Laptop,
  "Repair Service": Wrench,
  Education: GraduationCap,
  Other: Building2,
};

export default function BusinessDirectoryPage() {
  const categoryScrollRef = useRef<HTMLDivElement>(null);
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

      <section className="relative isolate overflow-hidden border-b border-border bg-muted/30 px-4 py-20 sm:px-6 md:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-primary/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 top-1/3 size-80 rounded-full bg-warning/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-1/3 size-64 rounded-full bg-success/20 blur-3xl"
        />

        <div className="relative mx-auto max-w-3xl text-center">
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl md:text-6xl">
            Find great local businesses
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">Read real reviews from real customers.</p>

          <div className="relative mx-auto mt-8 max-w-xl">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search businesses, restaurants, salons, hotels..."
              className="h-14 pl-11 text-base"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            What are you looking for?
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => categoryScrollRef.current?.scrollBy({ left: -240, behavior: "smooth" })}
              className="flex size-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              aria-label="Scroll categories left"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => categoryScrollRef.current?.scrollBy({ left: 240, behavior: "smooth" })}
              className="flex size-8 items-center justify-center rounded-full border border-primary text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
              aria-label="Scroll categories right"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
        <div
          ref={categoryScrollRef}
          className="scrollbar-none flex gap-6 overflow-x-auto pb-2"
        >
          {BUSINESS_CATEGORIES.map((c) => {
            const Icon = CATEGORY_ICONS[c] ?? Store;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className="flex shrink-0 flex-col items-center gap-2 text-center"
              >
                <span className="flex size-14 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:border-primary hover:text-primary">
                  <Icon className="size-5" strokeWidth={1.5} />
                </span>
                <span className="w-20 text-xs text-muted-foreground">{c}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-primary/10 px-6 py-8 sm:px-10">
          <div className="relative z-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-heading text-xl font-semibold text-foreground">Looking to grow your business?</p>
              <p className="mt-1 text-muted-foreground">Strengthen your reputation with reviews on ReviewHub.</p>
            </div>
            <Button size="lg" className="rounded-full px-6" render={<Link href="/register" />}>
              Get started
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-6 rounded-3xl bg-success/15 p-8 sm:grid-cols-2 sm:p-10">
          <div className="flex flex-col justify-center">
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              We&apos;re ReviewHub
            </h2>
            <p className="mt-3 text-muted-foreground">
              We&apos;re a review platform that&apos;s open to everyone. Our vision is to become the go-to symbol of
              trust — by empowering people to choose with confidence, and helping businesses improve.
            </p>
            <Button className="mt-5 w-fit rounded-full" render={<Link href="/about" />}>
              What we do
            </Button>
          </div>
          <div className="flex flex-col justify-center rounded-2xl bg-foreground p-6 text-background">
            <p className="font-semibold">Every scan tells a story</p>
            <p className="mt-1 text-sm text-background/80">
              See how ReviewHub helps local businesses turn everyday visits into lasting trust.
            </p>
            <Button
              variant="outline"
              className="mt-5 w-fit rounded-full border-background/40 bg-transparent text-background hover:bg-background/10 hover:text-background"
              render={<Link href="/how-it-works" />}
            >
              Take a look
            </Button>
          </div>
        </div>
      </section>

      <section id="results" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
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
