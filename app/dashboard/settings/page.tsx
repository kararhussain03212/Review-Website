"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { KeyRound, Loader2, Save } from "lucide-react";
import { useAuthStore } from "@/lib/auth/store";
import { authClient } from "@/lib/auth/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/dashboard/shell/ThemeToggle";
import { PageTransition } from "@/components/dashboard/page-transition";
import { PasswordField } from "@/components/auth/PasswordField";
import {
  changePasswordSchema,
  setPasswordSchema,
  type ChangePasswordValues,
  type SetPasswordValues,
} from "@/lib/auth/schemas";
import { changePassword, AuthError } from "@/lib/auth/service";
import { setAccountPassword } from "@/lib/api/account";
import { ApiError } from "@/lib/api/client";

const NOTIFICATION_PREFS = [
  { id: "new-review", label: "New review received", description: "Get notified the moment a customer leaves a review." },
  { id: "weekly-summary", label: "Weekly summary", description: "A digest of reviews, scans, and growth every Monday." },
  { id: "billing", label: "Billing alerts", description: "Payment confirmations and renewal reminders." },
  { id: "employee", label: "Employee activity", description: "When employees are added, invited, or removed." },
];

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const [prefs, setPrefs] = useState<Record<string, boolean>>({
    "new-review": true,
    "weekly-summary": true,
    billing: true,
    employee: false,
  });

  const { data: linkedAccounts, isPending: accountsPending } = useQuery({
    queryKey: ["linked-accounts"],
    queryFn: async () => {
      const { data } = await authClient.listAccounts();
      return data ?? [];
    },
  });
  const hasPassword = linkedAccounts?.some((account) => account.provider === "credential") ?? false;

  const [passwordFormError, setPasswordFormError] = useState<string | null>(null);
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors, isSubmitting: isChangingPassword },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  async function onChangePassword(values: ChangePasswordValues) {
    setPasswordFormError(null);
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success("Password changed successfully");
      resetPasswordForm();
    } catch (err) {
      setPasswordFormError(err instanceof AuthError ? err.message : "Something went wrong. Please try again.");
    }
  }

  const [newPasswordFormError, setNewPasswordFormError] = useState<string | null>(null);
  const {
    register: registerSetPassword,
    handleSubmit: handleSetPasswordSubmit,
    reset: resetSetPasswordForm,
    formState: { errors: setPasswordErrors, isSubmitting: isSettingPassword },
  } = useForm<SetPasswordValues>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  async function onSetPassword(values: SetPasswordValues) {
    setNewPasswordFormError(null);
    try {
      await setAccountPassword(values.newPassword);
      toast.success("Password set successfully — you can now sign in with it too");
      resetSetPasswordForm();
      queryClient.invalidateQueries({ queryKey: ["linked-accounts"] });
    } catch (err) {
      setNewPasswordFormError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <PageTransition>
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your account, appearance, and notification preferences.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Your personal account details</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="settings-name">Full name</Label>
            <Input id="settings-name" value={user?.name ?? ""} disabled />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="settings-email">Email</Label>
            <Input id="settings-email" type="email" value={user?.email ?? ""} disabled />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>
            {hasPassword
              ? "Change the password used to sign in to your account"
              : "You signed up with Google — set a password to also sign in with email"}
          </CardDescription>
        </CardHeader>
        {accountsPending ? (
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-10 w-full sm:col-span-2" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        ) : hasPassword ? (
          <form onSubmit={handlePasswordSubmit(onChangePassword)} noValidate>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <PasswordField
                  id="settings-current-password"
                  label="Current password"
                  autoComplete="current-password"
                  registration={registerPassword("currentPassword")}
                  error={passwordErrors.currentPassword?.message}
                />
              </div>
              <PasswordField
                id="settings-new-password"
                label="New password"
                autoComplete="new-password"
                registration={registerPassword("newPassword")}
                error={passwordErrors.newPassword?.message}
              />
              <PasswordField
                id="settings-confirm-password"
                label="Confirm new password"
                autoComplete="new-password"
                registration={registerPassword("confirmPassword")}
                error={passwordErrors.confirmPassword?.message}
              />
              {passwordFormError && (
                <p className="text-sm text-destructive sm:col-span-2">{passwordFormError}</p>
              )}
            </CardContent>
            <CardFooter className="justify-end">
              <Button type="submit" size="sm" disabled={isChangingPassword}>
                {isChangingPassword ? <Loader2 className="animate-spin" /> : <Save />}
                Change password
              </Button>
            </CardFooter>
          </form>
        ) : (
          <form onSubmit={handleSetPasswordSubmit(onSetPassword)} noValidate>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <PasswordField
                id="settings-set-new-password"
                label="New password"
                autoComplete="new-password"
                registration={registerSetPassword("newPassword")}
                error={setPasswordErrors.newPassword?.message}
              />
              <PasswordField
                id="settings-set-confirm-password"
                label="Confirm new password"
                autoComplete="new-password"
                registration={registerSetPassword("confirmPassword")}
                error={setPasswordErrors.confirmPassword?.message}
              />
              {newPasswordFormError && (
                <p className="text-sm text-destructive sm:col-span-2">{newPasswordFormError}</p>
              )}
            </CardContent>
            <CardFooter className="justify-end">
              <Button type="submit" size="sm" disabled={isSettingPassword}>
                {isSettingPassword ? <Loader2 className="animate-spin" /> : <KeyRound />}
                Set password
              </Button>
            </CardFooter>
          </form>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose how ReviewHub looks on your device</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-foreground">Theme</p>
            <p className="text-sm text-muted-foreground">Switch between light and dark mode</p>
          </div>
          <ThemeToggle />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Choose what you want to be notified about</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-1">
          {NOTIFICATION_PREFS.map((pref, index) => (
            <div key={pref.id}>
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-foreground">{pref.label}</p>
                  <p className="text-sm text-muted-foreground">{pref.description}</p>
                </div>
                <Switch
                  checked={prefs[pref.id]}
                  onCheckedChange={(checked) =>
                    setPrefs((prev) => ({ ...prev, [pref.id]: checked }))
                  }
                />
              </div>
              {index < NOTIFICATION_PREFS.length - 1 && <Separator />}
            </div>
          ))}
        </CardContent>
        <CardFooter className="justify-end">
          <Button size="sm" onClick={() => toast.success("Notification preferences saved")}>
            <Save /> Save preferences
          </Button>
        </CardFooter>
      </Card>
    </PageTransition>
  );
}
