import type { Request, Response } from "express";
import { EmployeeInvitation } from "../models/EmployeeInvitation.js";
import { Employee } from "../models/Employee.js";
import { Subscription } from "../models/Subscription.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ok, fail } from "../utils/apiResponse.js";
import {
  acceptInvitationForExistingUser,
  createInvitation,
  getInvitationPreview,
} from "../services/invitation.service.js";
import type { CreateInvitationInput } from "../schemas/invitation.schema.js";

export const listInvitations = asyncHandler(async (req: Request, res: Response) => {
  const invitations = await EmployeeInvitation.find({
    businessId: req.user!.businessId,
    status: "pending",
  }).sort({ createdAt: -1 });
  ok(res, invitations);
});

export const createInvitationHandler = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as CreateInvitationInput;

  const [subscription, activeEmployees, pendingInvites] = await Promise.all([
    Subscription.findOne({ businessId: req.user!.businessId }),
    Employee.countDocuments({ businessId: req.user!.businessId }),
    EmployeeInvitation.countDocuments({ businessId: req.user!.businessId, status: "pending" }),
  ]);
  const limit = subscription?.employeesLimit ?? 1;
  if (activeEmployees + pendingInvites >= limit) {
    return fail(res, `Your plan allows up to ${limit} team member(s). Upgrade to invite more.`, 403);
  }

  const invitation = await createInvitation({
    businessId: req.user!.businessId!,
    email: body.email,
    name: body.name,
    role: body.role,
    permissions: body.permissions,
    invitedBy: req.user!.id,
  });
  return ok(res, { id: invitation._id, email: invitation.email, status: invitation.status }, 201);
});

export const cancelInvitation = asyncHandler(async (req: Request, res: Response) => {
  const invitation = await EmployeeInvitation.findOneAndUpdate(
    { _id: req.params.id, businessId: req.user!.businessId, status: "pending" },
    { status: "cancelled" },
    { new: true }
  );
  if (!invitation) {
    return fail(res, "Invitation not found", 404);
  }
  return ok(res, invitation);
});

export const previewInvitation = asyncHandler(async (req: Request, res: Response) => {
  const preview = await getInvitationPreview(req.params.token);
  ok(res, preview);
});

export const acceptInvitation = asyncHandler(async (req: Request, res: Response) => {
  try {
    const employee = await acceptInvitationForExistingUser(req.params.token, {
      id: req.user!.id,
      name: req.user!.name,
      email: req.user!.email,
    });
    ok(res, employee);
  } catch (err) {
    fail(res, err instanceof Error ? err.message : "Could not accept invitation.", 400);
  }
});
