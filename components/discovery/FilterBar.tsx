"use client";

import { useState } from "react";
import { Grid2X2, List, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter, SheetTrigger } from "@/components/ui/sheet";
import type { PublicBusinessSearchParams } from "@/lib/api/public-businesses";
import { BUSINESS_CATEGORIES } from "@/lib/onboarding/schema";
import { cn } from "@/lib/utils";

export const RATING_OPTIONS = [
  { label: "Any Rating", value: "any" },
  { label: "3.0+", value: "3" },
  { label: "4.0+", value: "4" },
  { label: "4.5+", value: "4.5" },
];

export const SORT_OPTIONS: { label: string; value: NonNullable<PublicBusinessSearchParams["sort"]> }[] = [
  { label: "Highest Rated", value: "rating" },
  { label: "Most Reviewed", value: "reviews" },
  { label: "Newest", value: "newest" },
  { label: "A–Z", value: "az" },
];

export type ViewMode = "grid" | "list";

interface FilterValues {
  category: string;
  city: string;
  rating: string;
  sort: NonNullable<PublicBusinessSearchParams["sort"]>;
}

interface FilterBarProps extends FilterValues {
  view: ViewMode;
  resultCount?: number;
  onCategoryChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onRatingChange: (value: string) => void;
  onSortChange: (value: NonNullable<PublicBusinessSearchParams["sort"]>) => void;
  onViewChange: (value: ViewMode) => void;
}

function CategorySelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v ?? "all")}>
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
  );
}

function RatingSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v ?? "any")}>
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
  );
}

export function SortDropdown({
  value,
  onChange,
}: {
  value: NonNullable<PublicBusinessSearchParams["sort"]>;
  onChange: (v: NonNullable<PublicBusinessSearchParams["sort"]>) => void;
}) {
  return (
    <Select value={value} onValueChange={(v) => onChange((v as typeof value) ?? "rating")}>
      <SelectTrigger className="w-44">
        <SelectValue placeholder="Sort by" />
      </SelectTrigger>
      <SelectContent>
        {SORT_OPTIONS.map((s) => (
          <SelectItem key={s.value} value={s.value}>
            {s.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function ViewToggle({ value, onChange }: { value: ViewMode; onChange: (v: ViewMode) => void }) {
  return (
    <div className="hidden items-center gap-1 rounded-lg border border-border p-1 sm:flex" role="group" aria-label="View">
      <button
        type="button"
        aria-pressed={value === "grid"}
        aria-label="Grid view"
        onClick={() => onChange("grid")}
        className={cn(
          "flex size-7 items-center justify-center rounded-md transition-colors",
          value === "grid" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
        )}
      >
        <Grid2X2 className="size-4" />
      </button>
      <button
        type="button"
        aria-pressed={value === "list"}
        aria-label="List view"
        onClick={() => onChange("list")}
        className={cn(
          "flex size-7 items-center justify-center rounded-md transition-colors",
          value === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
        )}
      >
        <List className="size-4" />
      </button>
    </div>
  );
}

export function FilterBar({
  category,
  city,
  rating,
  sort,
  view,
  resultCount,
  onCategoryChange,
  onCityChange,
  onRatingChange,
  onSortChange,
  onViewChange,
}: FilterBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {typeof resultCount === "number" ? `${resultCount} ${resultCount === 1 ? "business" : "businesses"} found` : ""}
      </p>

      <div className="flex items-center gap-2">
        {/* Desktop filters */}
        <div className="hidden items-center gap-2 sm:flex">
          <CategorySelect value={category} onChange={onCategoryChange} />
          <Input
            value={city}
            onChange={(e) => onCityChange(e.target.value)}
            placeholder="City"
            aria-label="City"
            autoComplete="off"
            className="h-9 w-36"
          />
          <RatingSelect value={rating} onChange={onRatingChange} />
        </div>

        {/* Mobile filter drawer */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger render={<Button variant="outline" size="sm" className="gap-1.5 sm:hidden" />}>
            <SlidersHorizontal className="size-4" />
            Filters
          </SheetTrigger>
          <SheetContent side="bottom" className="rounded-t-2xl">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-4 px-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground">Category</label>
                <CategorySelect value={category} onChange={onCategoryChange} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground">City</label>
                <Input value={city} onChange={(e) => onCityChange(e.target.value)} placeholder="City" autoComplete="off" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground">Rating</label>
                <RatingSelect value={rating} onChange={onRatingChange} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground">Sort</label>
                <SortDropdown value={sort} onChange={onSortChange} />
              </div>
            </div>
            <SheetFooter>
              <Button onClick={() => setMobileOpen(false)}>Show results</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>

        <div className="hidden sm:block">
          <SortDropdown value={sort} onChange={onSortChange} />
        </div>

        <ViewToggle value={view} onChange={onViewChange} />
      </div>
    </div>
  );
}
