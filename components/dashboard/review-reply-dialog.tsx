"use client";

import { useState } from "react";
import { Loader2, Reply } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { StarRating } from "@/components/dashboard/star-rating";
import { replyToReview } from "@/lib/api/reviews";
import { ApiError } from "@/lib/api/client";
import type { Review } from "@/lib/dashboard/types";

interface ReviewReplyDialogProps {
  review: Review;
  compact?: boolean;
  onReplied?: () => void;
}

export function ReviewReplyDialog({ review, compact = false, onReplied }: ReviewReplyDialogProps) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState(review.reply ?? "");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    setSubmitting(true);
    try {
      await replyToReview(review.id, message);
      setOpen(false);
      toast.success("Reply sent", {
        description: `${review.customerName} will be notified of your response.`,
      });
      onReplied?.();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not send reply");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size={compact ? "icon-sm" : "sm"}
            aria-label={compact ? "Reply" : undefined}
          />
        }
      >
        <Reply />
        {!compact && "Reply"}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reply to {review.customerName}</DialogTitle>
          <DialogDescription>
            Your reply is public and will appear underneath their review.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-lg bg-muted/50 p-3">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">{review.customerName}</span>
            <StarRating rating={review.rating} />
          </div>
          <p className="text-sm text-muted-foreground">{review.text}</p>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="reply-message">Your reply</Label>
          <textarea
            id="reply-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            placeholder="Thank you for taking the time to leave a review..."
            className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitting || !message.trim()}>
            {submitting && <Loader2 className="animate-spin" />}
            Send reply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
