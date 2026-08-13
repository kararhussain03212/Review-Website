"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CreditCard } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchSubscription } from "@/lib/api/subscription";
import { formatDate } from "@/lib/dashboard/format";

export function RenewalWidget() {
  const { data: subscription, isPending } = useQuery({ queryKey: ["subscription"], queryFn: fetchSubscription });
  const usagePercent = subscription ? Math.round((subscription.reviewsUsed / subscription.reviewsLimit) * 100) : 0;

  if (isPending) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="size-4 text-muted-foreground" />
            Subscription
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-6 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!subscription) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="size-4 text-muted-foreground" />
          Subscription
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">{subscription.tier} plan</span>
          <span className="text-sm text-muted-foreground">${subscription.price}/mo</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Renews on {formatDate(subscription.renewalDate)}
        </p>
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Reviews used</span>
            <span>
              {subscription.reviewsUsed}/{subscription.reviewsLimit}
            </span>
          </div>
          <Progress value={usagePercent} />
        </div>
        <Button nativeButton={false} size="sm" variant="outline" render={<Link href="/dashboard/subscription" />}>
          Manage subscription
        </Button>
      </CardContent>
    </Card>
  );
}
