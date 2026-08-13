"use client";

import { motion } from "framer-motion";
import { Check, MapPin, X } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StarRating } from "@/components/dashboard/star-rating";
import { ReviewReplyDialog } from "@/components/dashboard/review-reply-dialog";
import { staggerItem } from "@/components/dashboard/page-transition";
import { formatDate } from "@/lib/dashboard/format";
import { cn } from "@/lib/utils";
import type { Review } from "@/lib/dashboard/types";

const STATUS_STYLES: Record<Review["status"], string> = {
  published: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  pending: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  rejected: "bg-red-500/10 text-red-600 dark:text-red-400",
};

interface ReviewCardProps {
  review: Review;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  showActions?: boolean;
}

export function ReviewCard({ review, onApprove, onReject, showActions = true }: ReviewCardProps) {
  return (
    <motion.div variants={staggerItem}>
      <Card>
        <CardContent className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <Avatar>
                <AvatarFallback>{review.customerInitials}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium text-foreground">{review.customerName}</p>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                  <StarRating rating={review.rating} />
                  <span>{formatDate(review.date)}</span>
                  <span className="inline-flex items-center gap-0.5">
                    <MapPin className="size-3" />
                    {review.location}
                  </span>
                </div>
              </div>
            </div>
            <Badge className={cn("capitalize", STATUS_STYLES[review.status])} variant="outline">
              {review.status}
            </Badge>
          </div>

          <p className="text-sm text-muted-foreground">{review.text}</p>

          {review.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={review.imageUrl}
              alt={`Photo from ${review.customerName}'s review`}
              className="h-32 w-32 rounded-lg object-cover ring-1 ring-foreground/10"
            />
          )}

          {review.reply && (
            <div className="ml-4 rounded-lg border-l-2 border-primary/40 bg-muted/50 px-3 py-2">
              <p className="text-xs font-medium text-foreground">Your reply</p>
              <p className="text-xs text-muted-foreground">{review.reply}</p>
            </div>
          )}

          {showActions && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <ReviewReplyDialog review={review} />
              {review.status === "pending" && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-emerald-600 hover:text-emerald-600 dark:text-emerald-400"
                    onClick={() => onApprove?.(review.id)}
                  >
                    <Check />
                    Approve
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-600 dark:text-red-400"
                    onClick={() => onReject?.(review.id)}
                  >
                    <X />
                    Reject
                  </Button>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
