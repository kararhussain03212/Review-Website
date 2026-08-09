import { BarChart3 } from "lucide-react";

export function ChartEmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1.5 text-center">
      <BarChart3 className="size-6 text-muted-foreground" strokeWidth={1.6} />
      <p className="text-sm font-medium text-foreground">Not enough data yet</p>
      <p className="max-w-56 text-xs text-muted-foreground">
        Your analytics will appear as customers interact with your business.
      </p>
    </div>
  );
}
