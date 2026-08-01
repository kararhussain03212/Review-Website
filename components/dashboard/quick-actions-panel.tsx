"use client";

import Link from "next/link";
import { toast } from "sonner";
import { Download, QrCode, Sparkles, UserPlus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const actions = [
  { label: "Create QR Code", icon: QrCode, href: "/dashboard/qr-codes" },
  { label: "Invite Employee", icon: UserPlus, href: "/dashboard/employees" },
  { label: "Export Reviews", icon: Download, action: "export" as const },
  { label: "Upgrade Plan", icon: Sparkles, href: "/dashboard/subscription" },
];

export function QuickActionsPanel() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick actions</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2">
        {actions.map((action) =>
          action.href ? (
            <Button key={action.label} nativeButton={false} variant="outline" render={<Link href={action.href} />} className="h-auto flex-col gap-2 py-4">
              <action.icon className="size-4" />
              <span className="text-xs font-medium">{action.label}</span>
            </Button>
          ) : (
            <Button
              key={action.label}
              variant="outline"
              className="h-auto flex-col gap-2 py-4"
              onClick={() =>
                toast.success("Reviews exported", {
                  description: "Your CSV export is ready to download.",
                })
              }
            >
              <action.icon className="size-4" />
              <span className="text-xs font-medium">{action.label}</span>
            </Button>
          )
        )}
      </CardContent>
    </Card>
  );
}
