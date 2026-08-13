import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { validate } from "../middleware/validate.js";
import { setPasswordSchema } from "../schemas/account.schema.js";
import { setAccountPassword } from "../controllers/account.controller.js";

export const accountRouter = Router();

accountRouter.use(requireAuth);
accountRouter.post("/set-password", validate(setPasswordSchema), setAccountPassword);
