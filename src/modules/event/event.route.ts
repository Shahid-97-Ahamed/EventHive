import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { createEventSchema } from "./event.validation";
import { eventController } from "./event.controller";

const router = Router();

router.post("/",
    authenticate,
    authorize("organizer"),
    validate(createEventSchema),
    eventController.create)

export const eventRouter =router;