import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import { listInvoices } from "../controllers/billing.controller.js";

export const billingRouter = Router();

billingRouter.use(requireAuth, requireBusiness);

billingRouter.get("/invoices", listInvoices);
