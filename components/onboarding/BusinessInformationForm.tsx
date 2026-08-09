import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BUSINESS_CATEGORIES } from "@/lib/onboarding/schema";

export interface BusinessInfoState {
  name: string;
  category: string;
  description: string;
}

export function BusinessInformationForm({
  value,
  onChange,
  errors,
}: {
  value: BusinessInfoState;
  onChange: (next: BusinessInfoState) => void;
  errors?: Partial<Record<keyof BusinessInfoState, string>>;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="ob-name">Business name</Label>
        <Input
          id="ob-name"
          value={value.name}
          onChange={(e) => onChange({ ...value, name: e.target.value })}
          aria-invalid={!!errors?.name}
        />
        {errors?.name && <p className="text-xs text-destructive">{errors.name}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="ob-category">Category</Label>
        <Select value={value.category} onValueChange={(v) => onChange({ ...value, category: v ?? "" })}>
          <SelectTrigger id="ob-category" className="w-full">
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            {BUSINESS_CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors?.category && <p className="text-xs text-destructive">{errors.category}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="ob-description">Description</Label>
        <textarea
          id="ob-description"
          value={value.description}
          onChange={(e) => onChange({ ...value, description: e.target.value })}
          rows={4}
          placeholder="Tell customers what makes your business special..."
          className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
        />
      </div>
    </div>
  );
}
