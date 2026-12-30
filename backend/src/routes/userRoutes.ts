import { Router } from "express";
import { syncUser, getCurrentUser }  from "../controllers/userController";
import { requireAuth } from "@clerk/express";

const router = Router();
//api/users/sync - post => sync the clerk user to db(protected)
// router.post("/sync", requireAuth(), syncUser);
router.post("/sync", syncUser);
router.get("/me", getCurrentUser);
export default router;

