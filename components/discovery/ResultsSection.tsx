"use client";

import { useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Store } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/dashboard/empty-state";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { BusinessCard } from "@/components/public/BusinessCard";
import { BusinessListItem } from "@/components/discovery/BusinessListItem";
import { FilterBar, type ViewMode } from "@/components/discovery/FilterBar";
import { searchPublicBusinesses, type PublicBusinessSearchParams } from "@/lib/api/public-businesses";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

const RESULTS_LIMIT = 12;

interface ResultsSectionProps {
  q: string;
  category: string;
  city: string;
  rating: string;
  sort: NonNullable<PublicBusinessSearchParams["sort"]>;
  view: ViewMode;
  onCategoryChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onRatingChange: (value: string) => void;
  onSortChange: (value: NonNullable<PublicBusinessSearchParams["sort"]>) => void;
  onViewChange: (value: ViewMode) => void;
  onClearFilters: () => void;
}

export function ResultsSection({
  q,
  category,
  city,
  rating,
  sort,
  view,
  onCategoryChange,
  onCityChange,
  onRatingChange,
  onSortChange,
  onViewChange,
  onClearFilters,
}: ResultsSectionProps) {
  const debouncedCity = useDebouncedValue(city, 350);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const queryParams = {
    q: q || undefined,
    category: category === "all" ? undefined : category,
    city: debouncedCity || undefined,
    rating: rating === "any" ? undefined : Number(rating),
    sort,
  };

  const { data, isPending, isError, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } = useInfiniteQuery({
    queryKey: ["public-businesses", queryParams],
    queryFn: ({ pageParam }) => searchPublicBusinesses({ ...queryParams, page: pageParam, limit: RESULTS_LIMIT }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.page < lastPage.pagination.totalPages ? lastPage.pagination.page + 1 : undefined,
  });

  const businesses = data?.pages.flatMap((page) => page.businesses) ?? [];
  const total = data?.pages[0]?.pagination.total;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <section id="results" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <FilterBar
        category={category}
        city={city}
        rating={rating}
        sort={sort}
        view={view}
        resultCount={total}
        onCategoryChange={onCategoryChange}
        onCityChange={onCityChange}
        onRatingChange={onRatingChange}
        onSortChange={onSortChange}
        onViewChange={onViewChange}
      />

      {isPending ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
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
      ) : isError ? (
        <EmptyState
          icon={Store}
          title="We couldn't load businesses"
          description="Something went wrong while loading local businesses."
          action={
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Try Again
            </Button>
          }
        />
      ) : businesses.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No businesses found"
          description={
            q
              ? `We couldn't find businesses matching "${q}". Try checking your spelling, searching another category, or choosing another location.`
              : "Try another search, category, or location."
          }
          action={
            <Button variant="outline" size="sm" onClick={onClearFilters}>
              Clear Search
            </Button>
          }
        />
      ) : (
        <>
          <RevealGroup
            className={
              view === "grid"
                ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
                : "flex flex-col gap-3"
            }
          >
            {businesses.map((business) =>
              view === "grid" ? (
                <RevealItem key={business.slug}>
                  <BusinessCard business={business} />
                </RevealItem>
              ) : (
                <RevealItem key={business.slug}>
                  <BusinessListItem business={business} />
                </RevealItem>
              )
            )}
          </RevealGroup>

          <div ref={sentinelRef} className="h-1" aria-hidden />

          {hasNextPage && (
            <div className="mt-6 flex justify-center">
              <Button variant="outline" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                {isFetchingNextPage ? "Loading…" : "Load more"}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
