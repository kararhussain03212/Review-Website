import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import type { BusinessContactValues } from "@/lib/onboarding/schema";

export function BusinessContactForm({
  value,
  onChange,
  errors,
}: {
  value: BusinessContactValues;
  onChange: (next: BusinessContactValues) => void;
  errors?: Partial<Record<keyof BusinessContactValues, string>>;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="ob-phone">Phone</Label>
          <Input id="ob-phone" value={value.phone} onChange={(e) => onChange({ ...value, phone: e.target.value })} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="ob-email">Email</Label>
          <Input
            id="ob-email"
            type="email"
            value={value.email}
            onChange={(e) => onChange({ ...value, email: e.target.value })}
            aria-invalid={!!errors?.email}
          />
          {errors?.email && <p className="text-xs text-destructive">{errors.email}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="ob-website">Website</Label>
          <Input
            id="ob-website"
            value={value.website}
            onChange={(e) => onChange({ ...value, website: e.target.value })}
            placeholder="https://"
            aria-invalid={!!errors?.website}
          />
          {errors?.website && <p className="text-xs text-destructive">{errors.website}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="ob-whatsapp">WhatsApp</Label>
          <Input
            id="ob-whatsapp"
            value={value.whatsapp}
            onChange={(e) => onChange({ ...value, whatsapp: e.target.value })}
          />
        </div>
      </div>

      <p className="mt-2 text-sm font-medium text-foreground">Social links (optional)</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {(["facebook", "instagram", "tiktok", "linkedin"] as const).map((key) => (
          <div key={key} className="flex flex-col gap-1.5">
            <Label htmlFor={`ob-${key}`} className="capitalize">
              {key}
            </Label>
            <Input
              id={`ob-${key}`}
              value={value.social[key] ?? ""}
              onChange={(e) => onChange({ ...value, social: { ...value.social, [key]: e.target.value } })}
              placeholder="https://"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
