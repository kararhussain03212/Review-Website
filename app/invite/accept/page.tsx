import { Suspense } from "react";
import type { Metadata } from "next";
import { AcceptInviteContent } from "@/components/auth/AcceptInviteContent";

export const metadata: Metadata = { title: "Accept invitation — ReviewHub" };

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={null}>
      <AcceptInviteContent />
    </Suspense>
  );
}
