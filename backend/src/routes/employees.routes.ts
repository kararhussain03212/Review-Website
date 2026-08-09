import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireBusiness } from "../middleware/requireBusinessOwnership.js";
import { requireRole } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.js";
import { updateEmployeeSchema } from "../schemas/employee.schema.js";
import { deleteEmployee, listEmployees, updateEmployee } from "../controllers/employees.controller.js";

export const employeesRouter = Router();

employeesRouter.use(requireAuth, requireBusiness);

employeesRouter.get("/", listEmployees);
employeesRouter.patch("/:id", requireRole("owner"), validate(updateEmployeeSchema), updateEmployee);
employeesRouter.delete("/:id", requireRole("owner"), deleteEmployee);
