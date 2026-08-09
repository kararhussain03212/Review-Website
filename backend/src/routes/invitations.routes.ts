import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import { requireRole } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.js";
import { createInvitationSchema } from "../schemas/invitation.schema.js";
import {
  acceptInvitation,
  cancelInvitation,
  createInvitationHandler,
  listInvitations,
  previewInvitation,
} from "../controllers/invitations.controller.js";

export const invitationsRouter = Router();

// Public — no auth: the accept page needs to show invitation details before login.
invitationsRouter.get("/:token/preview", previewInvitation);

// Authenticated — an existing account accepting an invite they were sent.
invitationsRouter.post("/:token/accept", requireAuth, acceptInvitation);

// Business-scoped management — owner only.
invitationsRouter.use(requireAuth, requireBusiness, requireRole("owner"));
invitationsRouter.get("/", listInvitations);
invitationsRouter.post("/", validate(createInvitationSchema), createInvitationHandler);
invitationsRouter.delete("/:id", cancelInvitation);
