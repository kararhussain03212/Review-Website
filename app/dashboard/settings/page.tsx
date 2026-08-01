"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Save } from "lucide-react";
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
import { ThemeToggle } from "@/components/dashboard/shell/ThemeToggle";
import { PageTransition } from "@/components/dashboard/page-transition";
import { business } from "@/lib/dashboard/mock-business";

const NOTIFICATION_PREFS = [
  { id: "new-review", label: "New review received", description: "Get notified the moment a customer leaves a review." },
  { id: "weekly-summary", label: "Weekly summary", description: "A digest of reviews, scans, and growth every Monday." },
  { id: "billing", label: "Billing alerts", description: "Payment confirmations and renewal reminders." },
  { id: "employee", label: "Employee activity", description: "When employees are added, invited, or removed." },
];

export default function SettingsPage() {
  const [prefs, setPrefs] = useState<Record<string, boolean>>({
    "new-review": true,
    "weekly-summary": true,
    billing: true,
    employee: false,
  });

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
            <Input id="settings-name" defaultValue={business.ownerName} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="settings-email">Email</Label>
            <Input id="settings-email" type="email" defaultValue="john@bellasbistro.com" />
          </div>
        </CardContent>
        <CardFooter className="justify-end">
          <Button size="sm" onClick={() => toast.success("Account details updated")}>
            <Save /> Save
          </Button>
        </CardFooter>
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
