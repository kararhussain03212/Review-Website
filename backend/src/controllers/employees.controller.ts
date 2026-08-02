import type { Request, Response } from "express";
import { Employee } from "../models/Employee.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { assertOwnedByBusiness } from "../middleware/requireBusinessOwnership.js";
import type { CreateEmployeeInput, UpdateEmployeeInput } from "../schemas/employee.schema.js";

function initialsOf(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export const listEmployees = asyncHandler(async (req: Request, res: Response) => {
  const employees = await Employee.find({ businessId: req.user!.businessId }).sort({ joinedDate: -1 });
  res.json(employees);
});

export const createEmployee = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as CreateEmployeeInput;
  const employee = await Employee.create({
    ...body,
    initials: initialsOf(body.name),
    status: "invited",
    reviewsHandled: 0,
    joinedDate: new Date().toISOString(),
    businessId: req.user!.businessId,
  });
  res.status(201).json(employee);
});

export const updateEmployee = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as UpdateEmployeeInput;
  const employee = await Employee.findById(req.params.id);
  assertOwnedByBusiness(employee, req.user!.businessId!);

  Object.assign(employee, body);
  await employee.save();
  res.json(employee);
});

export const deleteEmployee = asyncHandler(async (req: Request, res: Response) => {
  const employee = await Employee.findById(req.params.id);
  assertOwnedByBusiness(employee, req.user!.businessId!);

  await employee.deleteOne();
  res.status(204).send();
});
