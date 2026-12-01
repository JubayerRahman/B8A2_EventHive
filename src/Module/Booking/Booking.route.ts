import { Router } from "express";
import { bookingController } from "./Booking.controller";
import { authenticate } from "../../middlewares/auth.middleware";

const router = Router()

router.get("/", authenticate, bookingController.collcectBookingHistoryController)
router.post("/", authenticate, bookingController.makeAbookingController)
router.patch("/:id/cancel", authenticate, bookingController.bookingCalcalController)

export const bookingRouter = router