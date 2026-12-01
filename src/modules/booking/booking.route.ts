import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { bookingController } from "./booking.controller";
import { createBookingSchema } from "./booking.validation";

const router = Router();

router.post("/", authenticate, validate(createBookingSchema), bookingController.create);
router.get("/", authenticate, bookingController.list);

export const bookingRouter = router;