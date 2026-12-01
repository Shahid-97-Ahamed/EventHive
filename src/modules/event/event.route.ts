import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { createEventSchema, updateEventSchema } from "./event.validation";
import { eventController } from "./event.controller";

const router = Router();

router.post("/",
    authenticate,
    authorize("organizer"),
    validate(createEventSchema),
    eventController.create)

router.get("/",eventController.list)

router.get("/:id",eventController.getId)
router.patch("/:id",authenticate,authorize("organizer"),validate(updateEventSchema),eventController.update)
router.delete("/:id", authenticate, authorize("organizer"), eventController.remove)
export const eventRouter =router;