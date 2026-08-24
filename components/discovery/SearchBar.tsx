"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LocationSelector } from "@/components/discovery/LocationSelector";
import { SearchSuggestions, type Suggestion } from "@/components/discovery/SearchSuggestions";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  query: string;
  city: string;
  onQueryChange: (query: string) => void;
  onCityChange: (city: string) => void;
  onSubmit: (values: { query: string; city: string; category?: string }) => void;
  className?: string;
}

export function SearchBar({ query, city, onQueryChange, onCityChange, onSubmit, className }: SearchBarProps) {
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!suggestionsOpen) return;
    function handlePointerDown(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setSuggestionsOpen(false);
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [suggestionsOpen]);

  function handleSelect(suggestion: Suggestion) {
    setSuggestionsOpen(false);
    if (suggestion.type === "business") {
      window.location.href = `/business/${suggestion.slug}`;
      return;
    }
    if (suggestion.type === "category") {
      onQueryChange(suggestion.category);
      onSubmit({ query: suggestion.category, city, category: suggestion.category });
      return;
    }
    onQueryChange(query);
    onCityChange(suggestion.city);
    onSubmit({ query, city: suggestion.city });
  }

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <div className="relative z-50 flex flex-col overflow-visible rounded-2xl bg-background shadow-xl ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:divide-x sm:divide-border">
        <div className="flex flex-1 items-center gap-3 px-4 py-2 sm:py-0">
          <Search className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
          <div className="flex-1">
            <label htmlFor="discovery-search-input" className="block text-xs text-muted-foreground">
              What are you looking for?
            </label>
            <input
              id="discovery-search-input"
              value={query}
              onChange={(e) => {
                onQueryChange(e.target.value);
                setSuggestionsOpen(true);
              }}
              onFocus={() => setSuggestionsOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !suggestionsOpen) {
                  onSubmit({ query, city });
                }
              }}
              placeholder="Restaurants, cafés, salons..."
              className="h-8 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              autoComplete="off"
              role="combobox"
              aria-expanded={suggestionsOpen}
              aria-controls="discovery-search-suggestions"
            />
          </div>
        </div>

        <LocationSelector city={city} onCityChange={onCityChange} triggerClassName="sm:w-56" />

        <div className="p-2 sm:pl-0">
          <Button
            size="lg"
            className="w-full rounded-xl sm:w-auto"
            onClick={() => {
              setSuggestionsOpen(false);
              onSubmit({ query, city });
            }}
          >
            Search Businesses
          </Button>
        </div>
      </div>

      {suggestionsOpen && query.trim().length > 0 && (
        <div id="discovery-search-suggestions" className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-50">
          <SearchSuggestions query={query} onSelect={handleSelect} onClose={() => setSuggestionsOpen(false)} />
        </div>
      )}
    </div>
  );
}
