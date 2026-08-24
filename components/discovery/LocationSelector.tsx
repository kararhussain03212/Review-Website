"use client";

import { useState } from "react";
import { LocateFixed, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { POPULAR_CITIES, nearestCity } from "@/lib/discovery/locations";
import { cn } from "@/lib/utils";

interface LocationSelectorProps {
  city: string;
  onCityChange: (city: string) => void;
  className?: string;
  triggerClassName?: string;
}

export function LocationSelector({ city, onCityChange, className, triggerClassName }: LocationSelectorProps) {
  const [open, setOpen] = useState(false);
  const [locating, setLocating] = useState(false);

  function useMyLocation() {
    if (!navigator.geolocation) {
      toast.error("Location isn't supported on this browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const closest = nearestCity(latitude, longitude);
        onCityChange(closest.name);
        setLocating(false);
        setOpen(false);
        toast.success(`Showing businesses near ${closest.name}`);
      },
      () => {
        setLocating(false);
        toast.error("Couldn't access your location. Choose a city instead.");
      },
      { timeout: 8000 }
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        className={cn(
          "flex h-14 flex-1 items-center gap-3 rounded-xl px-4 text-left transition-colors hover:bg-muted/60",
          triggerClassName
        )}
      >
        <MapPin className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-muted-foreground">Where</span>
          <span className={cn("block truncate text-sm", !city && "text-muted-foreground")}>{city || "Any location"}</span>
        </span>
      </PopoverTrigger>
      <PopoverContent align="start" className={cn("w-72", className)}>
        <Input
          value={city}
          onChange={(e) => onCityChange(e.target.value)}
          placeholder="Enter a city"
          aria-label="City"
          autoComplete="off"
          className="h-9"
        />

        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-primary transition-colors hover:bg-muted disabled:opacity-60"
        >
          <LocateFixed className="size-4" strokeWidth={1.75} />
          {locating ? "Finding your location…" : "Use my location"}
        </button>

        <div>
          <p className="px-2.5 py-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Popular Locations
          </p>
          <div className="flex flex-col">
            {POPULAR_CITIES.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => {
                  onCityChange(c.name);
                  setOpen(false);
                }}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors hover:bg-muted",
                  city === c.name ? "font-medium text-primary" : "text-foreground"
                )}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
