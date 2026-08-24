"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";
import { Rating } from "@/components/public/Rating";
import { getCategoryIcon } from "@/lib/discovery/categories";
import { POPULAR_CITIES } from "@/lib/discovery/locations";
import { searchPublicBusinesses } from "@/lib/api/public-businesses";
import { BUSINESS_CATEGORIES } from "@/lib/onboarding/schema";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";

export type Suggestion =
  | { type: "business"; slug: string; name: string; category: string; city: string; rating: number; reviewCount: number }
  | { type: "category"; category: string }
  | { type: "location"; label: string; city: string };

interface SearchSuggestionsProps {
  query: string;
  onSelect: (suggestion: Suggestion) => void;
  onClose: () => void;
  className?: string;
}

export function SearchSuggestions({ query, onSelect, onClose, className }: SearchSuggestionsProps) {
  const debouncedQuery = useDebouncedValue(query.trim(), 300);
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const { data, isFetching } = useQuery({
    queryKey: ["discovery-suggestions", debouncedQuery],
    queryFn: () => searchPublicBusinesses({ q: debouncedQuery, limit: 5 }),
    enabled: debouncedQuery.length > 0,
  });

  const businesses: Suggestion[] = useMemo(
    () =>
      debouncedQuery
        ? (data?.businesses ?? []).map((b) => ({
            type: "business" as const,
            slug: b.slug,
            name: b.name,
            category: b.category,
            city: b.city,
            rating: b.rating,
            reviewCount: b.reviewCount,
          }))
        : [],
    [debouncedQuery, data]
  );

  const categories: Suggestion[] = useMemo(
    () =>
      debouncedQuery
        ? BUSINESS_CATEGORIES.filter((c) => c.toLowerCase().includes(debouncedQuery.toLowerCase()))
            .slice(0, 4)
            .map((category) => ({ type: "category" as const, category }))
        : [],
    [debouncedQuery]
  );

  const locations: Suggestion[] = useMemo(
    () =>
      debouncedQuery
        ? POPULAR_CITIES.slice(0, 3).map((city) => ({
            type: "location" as const,
            label: `${debouncedQuery} in ${city.name}`,
            city: city.name,
          }))
        : [],
    [debouncedQuery]
  );

  const items = useMemo(() => [...businesses, ...categories, ...locations], [businesses, categories, locations]);

  useEffect(() => {
    setActiveIndex(0);
  }, [debouncedQuery]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (items.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % items.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + items.length) % items.length);
      } else if (e.key === "Enter") {
        const active = items[activeIndex];
        if (active) {
          e.preventDefault();
          onSelect(active);
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [items, activeIndex, onSelect, onClose]);

  if (!debouncedQuery) return null;

  const showEmpty = !isFetching && items.length === 0;
  let runningIndex = -1;

  return (
    <div
      ref={listRef}
      role="listbox"
      aria-label="Search suggestions"
      className={cn(
        "max-h-96 overflow-y-auto rounded-xl bg-popover p-2 text-sm text-popover-foreground shadow-lg ring-1 ring-foreground/10",
        className
      )}
    >
      {isFetching && businesses.length === 0 && (
        <div className="px-3 py-4 text-center text-xs text-muted-foreground">Searching…</div>
      )}

      {showEmpty && (
        <div className="px-3 py-4 text-center text-xs text-muted-foreground">
          No matches for &ldquo;{debouncedQuery}&rdquo;
        </div>
      )}

      {businesses.length > 0 && (
        <div className="mb-1">
          <p className="px-3 py-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">Businesses</p>
          {businesses.map((s) => {
            if (s.type !== "business") return null;
            runningIndex++;
            const idx = runningIndex;
            return (
              <button
                key={s.slug}
                type="button"
                role="option"
                aria-selected={activeIndex === idx}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => onSelect(s)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors",
                  activeIndex === idx ? "bg-accent text-accent-foreground" : "hover:bg-muted"
                )}
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                  {s.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-foreground">{s.name}</span>
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Rating rating={s.rating} reviewCount={s.reviewCount} showCount={false} />
                    <span aria-hidden>·</span>
                    {s.city}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {categories.length > 0 && (
        <div className="mb-1">
          <p className="px-3 py-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">Categories</p>
          {categories.map((s) => {
            if (s.type !== "category") return null;
            runningIndex++;
            const idx = runningIndex;
            const Icon = getCategoryIcon(s.category);
            return (
              <button
                key={s.category}
                type="button"
                role="option"
                aria-selected={activeIndex === idx}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => onSelect(s)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors",
                  activeIndex === idx ? "bg-accent text-accent-foreground" : "hover:bg-muted"
                )}
              >
                <Icon className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                <span className="text-foreground">{s.category}</span>
              </button>
            );
          })}
        </div>
      )}

      {locations.length > 0 && (
        <div>
          <p className="px-3 py-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">Locations</p>
          {locations.map((s) => {
            if (s.type !== "location") return null;
            runningIndex++;
            const idx = runningIndex;
            return (
              <button
                key={s.label}
                type="button"
                role="option"
                aria-selected={activeIndex === idx}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => onSelect(s)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors",
                  activeIndex === idx ? "bg-accent text-accent-foreground" : "hover:bg-muted"
                )}
              >
                <MapPin className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                <span className="text-foreground">{s.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
