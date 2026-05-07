import {Router} from "express";
import  * as offerController from "../controllers/offerConstroller";
import { requireAuth } from "@clerk/express";

const router = Router();

//get//api/tasks/ - get all tasks (public)

router.post("/", requireAuth(), offerController.createOffer);
router.delete("/:id", requireAuth(), offerController.deleteOffer);

export default router;
