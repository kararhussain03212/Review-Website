"use client";

import { motion } from "framer-motion";
import { toast } from "sonner";
import { AlertCircle, Check, Loader2 } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PageTransition,
  staggerContainer,
  staggerItem,
} from "@/components/dashboard/page-transition";
import { plans as planCopy } from "@/lib/dashboard/mock-subscription";
import { fetchSubscription, checkoutPlan } from "@/lib/api/subscription";
import { ApiError } from "@/lib/api/client";
import { formatDate } from "@/lib/dashboard/format";
import { cn } from "@/lib/utils";

export default function SubscriptionPage() {
  const queryClient = useQueryClient();

  const {
    data: subscription,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({ queryKey: ["subscription"], queryFn: fetchSubscription });

  const checkoutMutation = useMutation({
    mutationFn: checkoutPlan,
    onSuccess: (_data, tier) => {
      queryClient.invalidateQueries({ queryKey: ["subscription"] });
      toast.success("Plan updated", { description: `Switched to the ${tier} plan.` });
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not update plan"),
  });

  if (isPending) {
    return (
      <PageTransition>
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Subscription
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your plan, usage, and billing cycle.</p>
        </div>
        <Skeleton className="h-40 w-full" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      </PageTransition>
    );
  }

  if (isError || !subscription) {
    return (
      <PageTransition>
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-12 text-center">
          <AlertCircle className="size-8 text-destructive" strokeWidth={1.6} />
          <p className="text-sm font-medium text-foreground">Couldn&apos;t load your subscription</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            {error instanceof ApiError ? error.message : "Something went wrong. Please try again."}
          </p>
          <button
            onClick={() => refetch()}
            className="text-sm font-medium text-foreground underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      </PageTransition>
    );
  }

  const reviewsPercent = Math.round((subscription.reviewsUsed / subscription.reviewsLimit) * 100);
  const employeesPercent = Math.round((subscription.employeesUsed / subscription.employeesLimit) * 100);

  return (
    <PageTransition>
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
          Subscription
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your plan, usage, and billing cycle.
        </p>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {subscription.tier} plan
              <Badge className="capitalize">{subscription.status}</Badge>
            </CardTitle>
            <CardDescription>Renews on {formatDate(subscription.renewalDate)}</CardDescription>
          </div>
          <p className="text-2xl font-semibold text-foreground">
            ${subscription.price}
            <span className="text-sm font-normal text-muted-foreground">/mo</span>
          </p>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-foreground">Reviews this month</span>
              <span className="text-muted-foreground">
                {subscription.reviewsUsed}/{subscription.reviewsLimit}
              </span>
            </div>
            <Progress value={reviewsPercent} />
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-foreground">Team members</span>
              <span className="text-muted-foreground">
                {subscription.employeesUsed}/{subscription.employeesLimit}
              </span>
            </div>
            <Progress value={employeesPercent} />
          </div>
        </CardContent>
      </Card>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-4 lg:grid-cols-3"
      >
        {planCopy.map((plan) => {
          const isCurrent = plan.tier === subscription.tier;
          return (
            <motion.div key={plan.tier} variants={staggerItem}>
              <Card className={cn("h-full", isCurrent && "ring-2 ring-primary")}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {plan.tier}
                    {isCurrent && <Badge variant="secondary">Current plan</Badge>}
                  </CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <p className="text-3xl font-semibold text-foreground">
                    ${plan.price}
                    <span className="text-sm font-normal text-muted-foreground">/mo</span>
                  </p>
                  <ul className="flex flex-col gap-2">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Check className="size-3.5 text-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant={isCurrent ? "outline" : "default"}
                    disabled={isCurrent || checkoutMutation.isPending}
                    onClick={() => checkoutMutation.mutate(plan.tier)}
                  >
                    {checkoutMutation.isPending && checkoutMutation.variables === plan.tier && (
                      <Loader2 className="animate-spin" />
                    )}
                    {isCurrent ? "Current plan" : "Upgrade"}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>
    </PageTransition>
  );
}
