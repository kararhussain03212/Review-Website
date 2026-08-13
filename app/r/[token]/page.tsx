"use client";

import { use, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, ImagePlus, Loader2, Sparkle, Star, X, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { fetchQrReviewInfo, submitQrReview } from "@/lib/api/qr-review";

function initialsOf(name: string) {
  return (
    name
      .split(" ")
      .map((p) => p[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "AN"
  );
}

export default function QrReviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);

  const { data: info, isPending, isError, error } = useQuery({
    queryKey: ["qr-review-info", token],
    queryFn: () => fetchQrReviewInfo(token),
    retry: false,
  });

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setSubmitError("Image must be smaller than 5MB.");
      return;
    }
    setSubmitError(null);
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function handleRemoveImage() {
    setImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0 || !name.trim() || !text.trim()) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await submitQrReview(token, {
        customerName: name.trim(),
        customerInitials: initialsOf(name.trim()),
        customerEmail: email.trim() || undefined,
        rating,
        text: text.trim(),
        image: image ?? undefined,
      });
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not submit your review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Loading business...</p>
        </div>
      </div>
    );
  }

  if (isError || !info) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-6">
        <div className="flex max-w-sm flex-col items-center gap-3 text-center">
          <XCircle className="size-10 text-destructive" strokeWidth={1.5} />
          <p className="font-heading text-lg font-semibold text-foreground">This QR review link is invalid or expired.</p>
          <p className="text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Please ask the business for a new QR code."}
          </p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-6">
        <div className="flex max-w-sm flex-col items-center gap-4 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <CheckCircle2 className="size-8" />
          </span>
          <h1 className="font-heading text-2xl font-semibold text-foreground">Thank You! 🎉</h1>
          <p className="text-sm text-muted-foreground">
            Your review has been submitted successfully. The business will review your feedback. Thank you for
            sharing your experience.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-muted/30 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2 text-sm font-semibold tracking-tight text-foreground">
          <span className="flex size-7 items-center justify-center rounded-md bg-foreground text-background">
            <Sparkle className="size-3.5" strokeWidth={2.4} />
          </span>
          ReviewHub
        </div>

        <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-foreground/10">
          <h1 className="text-center font-heading text-xl font-semibold text-foreground">{info.businessName}</h1>
          <p className="mt-1 text-center text-sm text-muted-foreground">How was your experience?</p>

          <div className="mt-5 flex justify-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-1"
                aria-label={`${star} star${star > 1 ? "s" : ""}`}
              >
                <Star
                  className={cn(
                    "size-10 transition-colors",
                    star <= (hoverRating || rating) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"
                  )}
                />
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="review-name">Your name</Label>
              <Input id="review-name" value={name} onChange={(e) => setName(e.target.value)} className="h-11" required />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="review-email">Email (optional)</Label>
              <Input
                id="review-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="review-text">Your review</Label>
              <textarea
                id="review-text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={4}
                required
                placeholder="Tell us about your experience..."
                className="w-full rounded-lg border border-input bg-transparent px-3 py-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="review-image">Add a photo (optional)</Label>
              <input
                ref={fileInputRef}
                id="review-image"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
              {imagePreview ? (
                <div className="relative h-32 w-32 overflow-hidden rounded-lg ring-1 ring-foreground/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imagePreview} alt="Review upload preview" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm"
                    aria-label="Remove image"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-input text-muted-foreground transition-colors hover:border-ring hover:text-foreground"
                >
                  <ImagePlus className="size-5" />
                  <span className="text-xs">Upload</span>
                </button>
              )}
            </div>

            {submitError && <p className="text-sm text-destructive">{submitError}</p>}

            <Button
              type="submit"
              size="lg"
              className="h-12 w-full text-base"
              disabled={submitting || rating === 0 || !name.trim() || !text.trim()}
            >
              {submitting && <Loader2 className="animate-spin" />}
              Submit Review
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
