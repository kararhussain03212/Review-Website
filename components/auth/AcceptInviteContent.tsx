"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/AuthShell";
import { AcceptInvitationForm } from "@/components/auth/AcceptInvitationForm";
import { Button } from "@/components/ui/button";
import { getInvitationPreview, acceptInvitation } from "@/lib/api/invitations";
import { ApiError } from "@/lib/api/client";
import { getCurrentUser } from "@/lib/auth/service";
import type { AuthUser } from "@/lib/auth/types";

export function AcceptInviteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [sessionUser, setSessionUser] = useState<AuthUser | null | undefined>(undefined);

  useEffect(() => {
    getCurrentUser().then(setSessionUser);
  }, []);

  const { data: preview, isPending } = useQuery({
    queryKey: ["invitation-preview", token],
    queryFn: () => getInvitationPreview(token),
    enabled: !!token,
  });

  const acceptMutation = useMutation({
    mutationFn: () => acceptInvitation(token),
    onSuccess: () => {
      toast.success("Invitation accepted");
      router.push("/dashboard");
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : "Could not accept invitation"),
  });

  if (!token) {
    return (
      <AuthShell title="Invalid link" description="This invitation link is missing a token.">
        <p className="text-sm text-muted-foreground">
          Ask the business owner to resend your invitation.
        </p>
      </AuthShell>
    );
  }

  if (isPending || sessionUser === undefined) {
    return (
      <AuthShell title="Checking invitation…" description="One moment.">
        <div className="flex justify-center py-6">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      </AuthShell>
    );
  }

  if (!preview?.valid) {
    return (
      <AuthShell title="Invitation unavailable" description="We couldn't find a valid invitation.">
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-card px-8 py-10 text-center ring-1 ring-foreground/10">
          <XCircle className="size-8 text-destructive" strokeWidth={1.6} />
          <p className="text-sm text-muted-foreground">
            {preview?.reason ?? "This invitation link is invalid."}
          </p>
        </div>
      </AuthShell>
    );
  }

  // Already logged in — accept directly if the emails match.
  if (sessionUser) {
    const emailMatches = sessionUser.email.toLowerCase() === preview.email?.toLowerCase();

    return (
      <AuthShell
        title={`Join ${preview.businessName}`}
        description={`You've been invited as a ${preview.role === "manager" ? "Manager" : "Staff"} member.`}
      >
        {emailMatches ? (
          <Button
            size="lg"
            className="h-11 w-full"
            onClick={() => acceptMutation.mutate()}
            disabled={acceptMutation.isPending}
          >
            {acceptMutation.isPending && <Loader2 className="size-4 animate-spin" />}
            Accept invitation
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">
            This invitation was sent to <strong>{preview.email}</strong>, but you&apos;re logged in as{" "}
            {sessionUser.email}. Log out and log back in with the invited email to accept it.
          </p>
        )}
      </AuthShell>
    );
  }

  // Not logged in — create the account, which auto-links to this invitation.
  return (
    <AuthShell
      title={`Join ${preview.businessName}`}
      description={`You've been invited as a ${preview.role === "manager" ? "Manager" : "Staff"} member. Create your account to accept.`}
    >
      <AcceptInvitationForm email={preview.email!} name={preview.name ?? ""} />
    </AuthShell>
  );
}
