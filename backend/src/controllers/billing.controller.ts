import type { Request, Response } from "express";
import { Invoice } from "../models/Invoice.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listInvoices = asyncHandler(async (req: Request, res: Response) => {
  const invoices = await Invoice.find({ businessId: req.user!.businessId }).sort({ date: -1 });
  res.json(invoices);
});
