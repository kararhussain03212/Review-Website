"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PublicHeader } from "@/components/public/PublicHeader";
import { Footer } from "@/components/sections/Footer";
import { DiscoveryHero } from "@/components/discovery/DiscoveryHero";
import { CategoryGrid } from "@/components/discovery/CategoryGrid";
import { ResultsSection } from "@/components/discovery/ResultsSection";
import { TopRatedSection } from "@/components/discovery/TopRatedSection";
import { BusinessCTA } from "@/components/discovery/BusinessCTA";
import { Hotel, Coffee } from "lucide-react";
import type { ViewMode } from "@/components/discovery/FilterBar";
import type { PublicBusinessSearchParams } from "@/lib/api/public-businesses";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

type SortValue = NonNullable<PublicBusinessSearchParams["sort"]>;

function BusinessDirectoryPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "all");
  const [city, setCity] = useState(searchParams.get("city") ?? "");
  const [rating, setRating] = useState(searchParams.get("rating") ?? "any");
  const [sort, setSort] = useState<SortValue>((searchParams.get("sort") as SortValue) ?? "rating");
  const [view, setView] = useState<ViewMode>((searchParams.get("view") as ViewMode) ?? "grid");

  const filters = useMemo(
    () => ({ q, category, city, rating, sort, view }),
    [q, category, city, rating, sort, view]
  );
  const debouncedFilters = useDebouncedValue(filters, 300);

  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedFilters.q) params.set("q", debouncedFilters.q);
    if (debouncedFilters.category !== "all") params.set("category", debouncedFilters.category);
    if (debouncedFilters.city) params.set("city", debouncedFilters.city);
    if (debouncedFilters.rating !== "any") params.set("rating", debouncedFilters.rating);
    if (debouncedFilters.sort !== "rating") params.set("sort", debouncedFilters.sort);
    if (debouncedFilters.view !== "grid") params.set("view", debouncedFilters.view);

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedFilters, pathname]);

  function scrollToResults() {
    document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleSearchSubmit(values: { query: string; city: string; category?: string }) {
    setQ(values.query);
    setCity(values.city);
    if (values.category) setCategory(values.category);
    scrollToResults();
  }

  function handleCategorySelect(selected: string) {
    setCategory((current) => (current === selected ? "all" : selected));
    scrollToResults();
  }

  function handleClearFilters() {
    setQ("");
    setCategory("all");
    setCity("");
    setRating("any");
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <PublicHeader />

      <DiscoveryHero query={q} city={city} onQueryChange={setQ} onCityChange={setCity} onSubmit={handleSearchSubmit} />

      <CategoryGrid activeCategory={category !== "all" ? category : undefined} onSelect={handleCategorySelect} />

      <ResultsSection
        q={q}
        category={category}
        city={city}
        rating={rating}
        sort={sort}
        view={view}
        onCategoryChange={setCategory}
        onCityChange={setCity}
        onRatingChange={setRating}
        onSortChange={setSort}
        onViewChange={setView}
        onClearFilters={handleClearFilters}
      />

      <TopRatedSection
        category="Hotel"
        title="Top Rated Hotels"
        description="Stay at the best-reviewed hotels recommended by real guests."
        icon={Hotel}
        gradient="bg-gradient-to-br from-indigo-500 to-blue-600"
      />

      <TopRatedSection
        category="Cafe"
        title="Top Rated Cafes"
        description="Sip and unwind at the highest-rated cafes near you."
        icon={Coffee}
        gradient="bg-gradient-to-br from-amber-500 to-orange-600"
      />

      <BusinessCTA />
      <Footer />
    </div>
  );
}

export default function BusinessesPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" />}>
      <BusinessDirectoryPage />
    </Suspense>
  );
}
