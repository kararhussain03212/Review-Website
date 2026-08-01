"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { waitlistSchema, type WaitlistValues } from "@/lib/waitlist-schema";
import { submitToWaitlist } from "@/lib/waitlist";

export function WaitlistForm() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<WaitlistValues>({
    resolver: zodResolver(waitlistSchema),
    defaultValues: { email: "", businessName: "" },
  });

  async function onSubmit(values: WaitlistValues) {
    await submitToWaitlist(values);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 px-8 py-10 text-center">
        <CheckCircle2 className="size-8 text-neutral-900" strokeWidth={1.6} />
        <p className="text-lg font-medium text-neutral-900">You&apos;re on the list</p>
        <p className="max-w-sm text-sm text-neutral-500">
          We&apos;ll email you as soon as ReviewHub is ready for your business.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mx-auto flex w-full max-w-md flex-col gap-4"
    >
      <div className="flex flex-col gap-1.5 text-left">
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          type="email"
          placeholder="you@business.com"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
        {errors.email && (
          <p className="text-sm text-red-600">{errors.email.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5 text-left">
        <Label htmlFor="businessName">Business name (optional)</Label>
        <Input
          id="businessName"
          type="text"
          placeholder="Noodle Haven"
          {...register("businessName")}
        />
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="mt-1 h-12 rounded-full text-base"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Joining...
          </>
        ) : (
          "Notify me"
        )}
      </Button>

      <p className="text-center text-xs text-neutral-400">
        No spam. We&apos;ll only email you about ReviewHub&apos;s launch.
      </p>
    </form>
  );
}
