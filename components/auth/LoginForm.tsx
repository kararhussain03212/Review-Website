"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { PasswordField } from "./PasswordField";
import { GoogleButton } from "./GoogleButton";
import { loginSchema, type LoginValues } from "@/lib/auth/schemas";
import { loginWithPassword, loginWithGoogleMock, AuthError } from "@/lib/auth/service";
import { useAuthStore } from "@/lib/auth/store";
import { setSessionCookie } from "@/lib/auth/session-cookie";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useAuthStore((s) => s.setUser);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: false },
  });

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    try {
      const user = await loginWithPassword(values);
      setUser(user);
      setSessionCookie(values.rememberMe);
      router.push(searchParams.get("redirect") || "/dashboard");
    } catch (err) {
      setFormError(err instanceof AuthError ? err.message : "Something went wrong. Please try again.");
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

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">Email</Label>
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
        autoComplete="current-password"
        registration={register("password")}
        error={errors.password?.message}
      />

      <div className="flex items-center justify-between">
        <Controller
          control={control}
          name="rememberMe"
          render={({ field }) => (
            <div className="flex items-center gap-2">
              <Checkbox id="rememberMe" checked={field.value} onCheckedChange={field.onChange} />
              <Label htmlFor="rememberMe" className="text-sm font-normal text-muted-foreground">
                Remember me
              </Label>
            </div>
          )}
        />
        <Link
          href="/forgot-password"
          className="text-sm font-medium text-foreground underline underline-offset-2"
        >
          Forgot password?
        </Link>
      </div>

      {formError && <p className="text-sm text-destructive">{formError}</p>}

      <Button type="submit" size="lg" className="mt-1 h-11" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Logging in…
          </>
        ) : (
          "Login"
        )}
      </Button>

      <div className="relative py-1 text-center text-xs text-muted-foreground">
        <span className="relative z-10 bg-background px-2">or</span>
        <div className="absolute inset-x-0 top-1/2 border-t border-border" />
      </div>

      <GoogleButton onClick={onGoogle} loading={googleLoading} />

      <p className="mt-2 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium text-foreground underline underline-offset-2">
          Create Account
        </Link>
      </p>

      <p className="text-center text-xs text-muted-foreground">
        Demo: demo@reviewhub.app / Demo1234!
      </p>
    </form>
  );
}
