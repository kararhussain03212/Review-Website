"use client";

import { LocateFixed, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { BusinessAddressValues } from "@/lib/onboarding/schema";

export function BusinessAddressForm({
  value,
  onChange,
  errors,
}: {
  value: BusinessAddressValues;
  onChange: (next: BusinessAddressValues) => void;
  errors?: Partial<Record<keyof BusinessAddressValues, string>>;
}) {
  const [locating, setLocating] = useState(false);

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      toast.error("Location isn't available in this browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({ ...value, location: { lat: pos.coords.latitude, lng: pos.coords.longitude } });
        setLocating(false);
        toast.success("Location captured");
      },
      () => {
        setLocating(false);
        toast.error("Couldn't get your location");
      }
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="ob-address">Street address</Label>
        <Input
          id="ob-address"
          value={value.address}
          onChange={(e) => onChange({ ...value, address: e.target.value })}
          aria-invalid={!!errors?.address}
        />
        {errors?.address && <p className="text-xs text-destructive">{errors.address}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="ob-city">City</Label>
          <Input
            id="ob-city"
            value={value.city}
            onChange={(e) => onChange({ ...value, city: e.target.value })}
            aria-invalid={!!errors?.city}
          />
          {errors?.city && <p className="text-xs text-destructive">{errors.city}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="ob-area">Area</Label>
          <Input id="ob-area" value={value.area} onChange={(e) => onChange({ ...value, area: e.target.value })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="ob-state">State / Province</Label>
          <Input id="ob-state" value={value.state} onChange={(e) => onChange({ ...value, state: e.target.value })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="ob-country">Country</Label>
          <Input
            id="ob-country"
            value={value.country}
            onChange={(e) => onChange({ ...value, country: e.target.value })}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="ob-postal">Postal code</Label>
          <Input
            id="ob-postal"
            value={value.postalCode}
            onChange={(e) => onChange({ ...value, postalCode: e.target.value })}
          />
        </div>
      </div>

      <Button type="button" variant="outline" size="sm" className="w-fit" onClick={useCurrentLocation} disabled={locating}>
        {locating ? <Loader2 className="animate-spin" /> : <LocateFixed />}
        Use my current location
      </Button>
      {value.location && (
        <p className="text-xs text-muted-foreground">
          Location saved ({value.location.lat.toFixed(4)}, {value.location.lng.toFixed(4)})
        </p>
      )}
    </div>
  );
}
