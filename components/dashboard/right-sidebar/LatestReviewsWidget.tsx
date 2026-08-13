import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StarRating } from "@/components/dashboard/star-rating";
import { fetchDashboard } from "@/lib/api/dashboard";
import { Skeleton } from "@/components/ui/skeleton";

export function LatestReviewsWidget() {
  const { data: dashboard } = useQuery({ queryKey: ["dashboard"], queryFn: fetchDashboard });
  const latest = dashboard?.recentReviews.slice(0, 3) ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="size-4 text-muted-foreground" />
          Latest reviews
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {!dashboard ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
        ) : latest.length === 0 ? (
          <p className="text-xs text-muted-foreground">No reviews yet</p>
        ) : (
          <>
            {latest.map((review) => (
              <div key={review._id} className="flex items-start gap-2.5">
                <Avatar size="sm">
                  <AvatarFallback>{review.customerInitials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-medium text-foreground">
                      {review.customerName}
                    </p>
                    <StarRating rating={review.rating} />
                  </div>
                  <p className="line-clamp-2 text-xs text-muted-foreground">{review.text}</p>
                </div>
              </div>
            ))}
            <Link
              href="/dashboard/reviews"
              className="text-center text-xs font-medium text-primary hover:underline"
            >
              View all reviews
            </Link>
          </>
        )}
      </CardContent>
    </Card>
  );
}
