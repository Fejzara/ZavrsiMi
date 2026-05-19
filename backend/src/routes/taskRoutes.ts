import {Router} from "express";
import  * as taskController from "../controllers/taskController";
import { requireAuth } from "@clerk/express";

const router = Router();


//get//api/tasks/ - get all tasks (public)
router.get("/", taskController.getAllTasks);
router.get("/me", requireAuth(), taskController.getMyTasks); // ovo mora biti prije /:id
router.get("/:id", taskController.getTaskById);
router.post("/", requireAuth(), taskController.createTask);
router.put("/:id", requireAuth(), taskController.updateTask);
router.get("/user/:userId", requireAuth(), taskController.getMyTasks);
router.delete("/:id", requireAuth(), taskController.deleteTask);
router.put("/:id/complete", requireAuth(), taskController.completeTask);
export default router;



