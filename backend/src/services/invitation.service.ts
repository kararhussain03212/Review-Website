import { ObjectId } from "mongodb";
import type { HydratedDocument } from "mongoose";
import { EmployeeInvitation, type EmployeeInvitationDoc } from "../models/EmployeeInvitation.js";
import { Employee } from "../models/Employee.js";
import { Business } from "../models/Business.js";
import { getRawDb } from "../config/db.js";
import { generateToken, hashToken } from "../utils/token.js";
import { sendInvitationEmail } from "../lib/email.js";
import { env } from "../config/env.js";
import { logActivity } from "./activity.service.js";

const INVITATION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface InvitePermissions {
  reviews: boolean;
  analytics: boolean;
  qrCodes: boolean;
  businessProfile: boolean;
  billing: boolean;
}

export async function createInvitation(params: {
  businessId: string;
  email: string;
  name: string;
  role: "manager" | "staff";
  permissions: InvitePermissions;
  invitedBy: string;
}) {
  const business = await Business.findById(params.businessId).select("name");
  const email = params.email.toLowerCase().trim();

  // A fresh invite supersedes any prior pending one for the same email on this business.
  await EmployeeInvitation.updateMany(
    { businessId: params.businessId, email, status: "pending" },
    { status: "cancelled" }
  );

  const { raw, hash } = generateToken();
  const invitation = await EmployeeInvitation.create({
    businessId: params.businessId,
    email,
    name: params.name,
    role: params.role,
    permissions: params.permissions,
    tokenHash: hash,
    expiresAt: new Date(Date.now() + INVITATION_TTL_MS),
    status: "pending",
    invitedBy: params.invitedBy,
  });

  const url = `${env.FRONTEND_URL}/invite/accept?token=${raw}`;
  await sendInvitationEmail(email, business?.name ?? "ReviewHub", params.role, url);

  return invitation;
}

/** Public preview for the accept page — never reveals the token hash. */
export async function getInvitationPreview(rawToken: string) {
  const invitation = await EmployeeInvitation.findOne({ tokenHash: hashToken(rawToken) });
  if (!invitation) {
    return { valid: false as const, reason: "This invitation link is invalid." };
  }
  if (invitation.status === "accepted") {
    return { valid: false as const, reason: "This invitation has already been used." };
  }
  if (invitation.status === "cancelled") {
    return { valid: false as const, reason: "This invitation has been cancelled." };
  }
  if (invitation.status === "expired" || invitation.expiresAt < new Date()) {
    return { valid: false as const, reason: "This invitation has expired." };
  }

  const business = await Business.findById(invitation.businessId).select("name");
  return {
    valid: true as const,
    email: invitation.email,
    name: invitation.name,
    role: invitation.role,
    businessName: business?.name ?? "this business",
  };
}

function initialsOf(name: string) {
  return (
    name
      .split(" ")
      .map((p) => p[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "EM"
  );
}

/**
 * Shared by both acceptance paths: a brand-new account (called from the
 * Better-Auth signup hook, business.service.ts) and an existing account
 * (called from the authenticated /api/invitations/:token/accept route).
 * Atomically flips the invitation to "accepted" so it can never be reused.
 */
async function consumeInvitation(invitationId: string) {
  return EmployeeInvitation.findOneAndUpdate(
    { _id: invitationId, status: "pending" },
    { status: "accepted" },
    { new: true }
  );
}

export async function linkUserToInvitation(
  user: { id: string; name: string; email: string },
  invitation: HydratedDocument<EmployeeInvitationDoc>
) {
  const consumed = await consumeInvitation(String(invitation._id));
  if (!consumed) {
    // Already accepted/cancelled by a concurrent request — nothing to do.
    return null;
  }

  const employee = await Employee.create({
    businessId: invitation.businessId,
    userId: user.id,
    name: user.name || invitation.name,
    initials: initialsOf(user.name || invitation.name),
    role: invitation.role,
    email: invitation.email,
    status: "active",
    reviewsHandled: 0,
    joinedDate: new Date().toISOString(),
    permissions: invitation.permissions,
  });

  // The invited user is a "staff" platform-role from now on — never "owner" —
  // and is scoped to the inviting business, not a business of their own.
  await getRawDb()
    .collection("user")
    .updateOne(
      { _id: new ObjectId(user.id) },
      { $set: { role: "staff", businessId: String(invitation.businessId) } }
    );

  await logActivity(String(invitation.businessId), "employee_joined", `${employee.name} joined your team`);

  return employee;
}

/** Called from the signup hook for brand-new accounts — matches by email only. */
export async function tryAutoLinkInvitedSignup(user: { id: string; name: string; email: string }) {
  const invitation = await EmployeeInvitation.findOne({
    email: user.email.toLowerCase().trim(),
    status: "pending",
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  if (!invitation) return null;
  return linkUserToInvitation(user, invitation);
}

/** Called from the authenticated accept endpoint for users who already have an account. */
export async function acceptInvitationForExistingUser(
  rawToken: string,
  user: { id: string; name: string; email: string }
) {
  const invitation = await EmployeeInvitation.findOne({ tokenHash: hashToken(rawToken) });
  if (!invitation || invitation.status !== "pending" || invitation.expiresAt < new Date()) {
    throw new Error("This invitation is no longer valid.");
  }
  if (invitation.email !== user.email.toLowerCase().trim()) {
    throw new Error("This invitation was sent to a different email address.");
  }
  const employee = await linkUserToInvitation(user, invitation);
  if (!employee) {
    throw new Error("This invitation is no longer valid.");
  }
  return employee;
}
