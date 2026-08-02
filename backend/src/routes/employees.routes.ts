import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import { validate } from "../middleware/validate.js";
import { createEmployeeSchema, updateEmployeeSchema } from "../schemas/employee.schema.js";
import {
  createEmployee,
  deleteEmployee,
  listEmployees,
  updateEmployee,
} from "../controllers/employees.controller.js";

export const employeesRouter = Router();

employeesRouter.use(requireAuth, requireBusiness);

employeesRouter.get("/", listEmployees);
employeesRouter.post("/", validate(createEmployeeSchema), createEmployee);
employeesRouter.patch("/:id", validate(updateEmployeeSchema), updateEmployee);
employeesRouter.delete("/:id", deleteEmployee);
