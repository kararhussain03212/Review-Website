import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingProps {
  rating: number;
  reviewCount?: number;
  size?: "sm" | "md";
  showCount?: boolean;
  className?: string;
}

const STAR_SIZE = { sm: "size-3.5", md: "size-4" };
const TEXT_SIZE = { sm: "text-sm", md: "text-base" };

export function Rating({ rating, reviewCount, size = "sm", showCount = true, className }: RatingProps) {
  const hasReviews = (reviewCount ?? 0) > 0;

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <span className="flex items-center gap-1">
        <Star className={cn(STAR_SIZE[size], "fill-amber-400 text-amber-400")} />
        <span className={cn("font-medium text-foreground", TEXT_SIZE[size])}>{hasReviews ? rating : "New"}</span>
      </span>
      {showCount && hasReviews && (
        <span className="text-xs text-muted-foreground">
          ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
        </span>
      )}
    </div>
  );
}
