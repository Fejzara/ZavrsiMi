import {Router} from "express";
import  * as offerController from "../controllers/offerConstroller";
import { requireAuth } from "@clerk/express";

const router = Router();

//get//api/tasks/ - get all tasks (public)

router.post("/:taskId", requireAuth(), offerController.createOffer);
router.delete("/:id", requireAuth(), offerController.deleteOffer);
router.patch("/:id/accept", requireAuth(), offerController.acceptOffer);
router.patch("/:id/reject", requireAuth(), offerController.rejectOffer);

export default router;
