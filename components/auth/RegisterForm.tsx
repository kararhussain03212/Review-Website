"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { PasswordField } from "./PasswordField";
import { GoogleButton } from "./GoogleButton";
import { registerSchema, type RegisterValues } from "@/lib/auth/schemas";
import { registerAccount, loginWithGoogleMock, AuthError } from "@/lib/auth/service";
import { useAuthStore } from "@/lib/auth/store";
import { setSessionCookie } from "@/lib/auth/session-cookie";

export function RegisterForm() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [submitted, setSubmitted] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "", agreeToTerms: false },
  });
  const agreeToTerms = useWatch({ control, name: "agreeToTerms" });

  async function onSubmit(values: RegisterValues) {
    try {
      await registerAccount(values);
      setSubmitted(true);
      setTimeout(() => router.push("/login"), 1800);
    } catch (err) {
      if (err instanceof AuthError) {
        setError("email", { message: err.message });
      }
    }
  }

  async function onGoogle() {
    setGoogleLoading(true);
    try {
      const user = await loginWithGoogleMock();
      setUser(user);
      setSessionCookie(true);
      router.push("/dashboard");
    } finally {
      setGoogleLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-card px-8 py-10 text-center ring-1 ring-foreground/10">
        <CheckCircle2 className="size-8 text-foreground" strokeWidth={1.6} />
        <p className="text-lg font-medium text-foreground">
          Your account has been created successfully.
        </p>
        <p className="max-w-sm text-sm text-muted-foreground">Redirecting you to login…</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">Full name</Label>
        <Input id="name" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} />
        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">Business email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
      </div>

      <PasswordField
        id="password"
        label="Password"
        autoComplete="new-password"
        registration={register("password")}
        error={errors.password?.message}
      />
      <PasswordField
        id="confirmPassword"
        label="Confirm password"
        autoComplete="new-password"
        registration={register("confirmPassword")}
        error={errors.confirmPassword?.message}
      />

      <Controller
        control={control}
        name="agreeToTerms"
        render={({ field }) => (
          <div className="flex items-start gap-2.5">
            <Checkbox
              id="agreeToTerms"
              checked={field.value}
              onCheckedChange={field.onChange}
              aria-invalid={!!errors.agreeToTerms}
              className="mt-0.5"
            />
            <Label htmlFor="agreeToTerms" className="text-sm font-normal text-muted-foreground">
              I agree to the{" "}
              <Link href="/terms" className="font-medium text-foreground underline underline-offset-2">
                Terms
              </Link>{" "}
              &amp;{" "}
              <Link href="/privacy" className="font-medium text-foreground underline underline-offset-2">
                Privacy Policy
              </Link>
            </Label>
          </div>
        )}
      />
      {errors.agreeToTerms && (
        <p className="-mt-2 text-sm text-destructive">{errors.agreeToTerms.message}</p>
      )}

      <Button type="submit" size="lg" className="mt-1 h-11" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Creating account…
          </>
        ) : (
          "Create Account"
        )}
      </Button>

      <div className="relative py-1 text-center text-xs text-muted-foreground">
        <span className="relative z-10 bg-background px-2">or</span>
        <div className="absolute inset-x-0 top-1/2 border-t border-border" />
      </div>

      <GoogleButton onClick={onGoogle} loading={googleLoading} disabled={!agreeToTerms} />

      <p className="mt-2 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-foreground underline underline-offset-2">
          Login
        </Link>
      </p>
    </form>
  );
}
