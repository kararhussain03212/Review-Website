import { apiFetch } from "./client";

export interface InvitationPreview {
  valid: boolean;
  reason?: string;
  email?: string;
  name?: string;
  role?: string;
  businessName?: string;
}

export async function getInvitationPreview(token: string): Promise<InvitationPreview> {
  return apiFetch<InvitationPreview>(`/api/invitations/${token}/preview`);
}

export async function acceptInvitation(token: string): Promise<void> {
  await apiFetch(`/api/invitations/${token}/accept`, { method: "POST" });
}
