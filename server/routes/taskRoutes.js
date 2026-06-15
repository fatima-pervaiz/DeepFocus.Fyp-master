import express from "express";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  clearCompletedTasks,
} from "../controllers/taskController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// All task routes require authentication
router.use(protect);

router.route("/")
  .get(getTasks)
  .post(createTask);

router.delete("/clear/completed", clearCompletedTasks);

router.route("/:id")
  .put(updateTask)
  .delete(deleteTask);

export default router;
