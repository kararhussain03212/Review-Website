"use client";

import { motion } from "framer-motion";
import { SearchBar } from "@/components/discovery/SearchBar";

interface DiscoveryHeroProps {
  query: string;
  city: string;
  onQueryChange: (query: string) => void;
  onCityChange: (city: string) => void;
  onSubmit: (values: { query: string; city: string; category?: string }) => void;
}

export function DiscoveryHero({ query, city, onQueryChange, onCityChange, onSubmit }: DiscoveryHeroProps) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border bg-muted/30 px-4 py-16 sm:px-6 md:py-24">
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
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl md:text-6xl"
        >
          Find a Great Local Business
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="mt-4 text-lg text-muted-foreground"
        >
          Discover trusted businesses near you, explore customer reviews, and find the right place for you.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="mt-8"
        >
          <SearchBar query={query} city={city} onQueryChange={onQueryChange} onCityChange={onCityChange} onSubmit={onSubmit} />
        </motion.div>
      </div>
    </section>
  );
}
