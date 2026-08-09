import type { Request, Response } from "express";
import { Employee } from "../models/Employee.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertOwnedByBusiness } from "../middleware/requireBusinessOwnership.js";
import { ok } from "../utils/apiResponse.js";
import type { UpdateEmployeeInput } from "../schemas/employee.schema.js";

export const listEmployees = asyncHandler(async (req: Request, res: Response) => {
  const employees = await Employee.find({ businessId: req.user!.businessId }).sort({ joinedDate: -1 });
  ok(res, employees);
});

// Employees are added via the invitation flow (see invitations.controller.ts) —
// an Employee record only exists once someone has actually accepted, linked to
// a real userId. There is intentionally no direct "create employee" endpoint.

export const updateEmployee = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as UpdateEmployeeInput;
  const employee = await Employee.findOne({ _id: req.params.id, businessId: req.user!.businessId });
  assertOwnedByBusiness(employee, req.user!.businessId!);

  Object.assign(employee, body);
  await employee.save();
  ok(res, employee);
});

export const deleteEmployee = asyncHandler(async (req: Request, res: Response) => {
  const employee = await Employee.findOne({ _id: req.params.id, businessId: req.user!.businessId });
  assertOwnedByBusiness(employee, req.user!.businessId!);

  await employee.deleteOne();
  res.status(204).send();
});
