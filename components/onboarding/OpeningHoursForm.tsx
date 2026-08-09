import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { DAYS, type Day } from "@/lib/onboarding/schema";
import type { OpeningHours, DayHours } from "@/lib/api/business";

const DAY_LABELS: Record<Day, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

const EMPTY_DAY: DayHours = { isOpen: false, is24h: false, open: "09:00", close: "18:00" };

export function OpeningHoursForm({
  value,
  onChange,
}: {
  value: OpeningHours;
  onChange: (next: OpeningHours) => void;
}) {
  function updateDay(day: Day, patch: Partial<DayHours>) {
    const current = value[day] ?? EMPTY_DAY;
    onChange({ ...value, [day]: { ...current, ...patch } });
  }

  return (
    <div className="flex flex-col divide-y divide-border rounded-lg border border-border">
      {DAYS.map((day) => {
        const day_ = value[day] ?? EMPTY_DAY;
        return (
          <div key={day} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <div className="flex w-32 shrink-0 items-center gap-2">
              <Switch checked={day_.isOpen} onCheckedChange={(checked) => updateDay(day, { isOpen: checked })} />
              <Label className="text-sm">{DAY_LABELS[day]}</Label>
            </div>
            {day_.isOpen ? (
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={!!day_.is24h}
                    onChange={(e) => updateDay(day, { is24h: e.target.checked })}
                  />
                  24 hours
                </label>
                {!day_.is24h && (
                  <>
                    <Input
                      type="time"
                      value={day_.open}
                      onChange={(e) => updateDay(day, { open: e.target.value })}
                      className="w-28"
                    />
                    <span className="text-xs text-muted-foreground">to</span>
                    <Input
                      type="time"
                      value={day_.close}
                      onChange={(e) => updateDay(day, { close: e.target.value })}
                      className="w-28"
                    />
                  </>
                )}
              </div>
            ) : (
              <span className="text-xs text-muted-foreground">Closed</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
