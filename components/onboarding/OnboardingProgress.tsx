import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = ["Business Info", "Contact", "Address", "Images", "Hours", "Review"];

export function OnboardingProgress({ step }: { step: number }) {
  return (
    <div className="mb-8">
      <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Step {Math.min(step + 1, STEPS.length)} of {STEPS.length}
        </span>
        <span>{STEPS[step]}</span>
      </div>
      <div className="flex gap-1.5">
        {STEPS.map((label, i) => (
          <div
            key={label}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              i < step ? "bg-primary" : i === step ? "bg-primary/60" : "bg-muted"
            )}
          />
        ))}
      </div>
      <div className="mt-3 hidden items-center gap-2 sm:flex">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-1.5">
            <span
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-medium",
                i < step
                  ? "bg-primary text-primary-foreground"
                  : i === step
                    ? "bg-primary/15 text-primary"
                    : "bg-muted text-muted-foreground"
              )}
            >
              {i < step ? <Check className="size-3" /> : i + 1}
            </span>
            {i < STEPS.length - 1 && <span className="h-px w-6 bg-border" />}
          </div>
        ))}
      </div>
    </div>
  );
}
