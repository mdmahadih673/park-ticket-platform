import { Router } from "express";
import { parkRouter } from "../modules/Parks/park.route.js";
import { availabilityRouter } from "../modules/Availability/availability.route.js";

const router = Router();

router.use('/availability', availabilityRouter);
router.use('/parks', parkRouter);
export default router;