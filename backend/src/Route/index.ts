import { Router } from "express";
import { parkRouter } from "../modules/Parks/park.route.js";
import { availabilityRouter } from "../modules/Availability/availability.route.js";
import paymentRoute from "../modules/payment/payment.route.js";

const router = Router();

router.use('/parks', parkRouter);
router.use('/payments', paymentRoute);

router.use('/availability', availabilityRouter);
export default router;