import express from "express";
import {
  createFocusSession,
  getFocusStats,
} from "../controllers/focusController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Focus routes require authentication
router.use(protect);

router.post("/session", createFocusSession);
router.get("/stats", getFocusStats);

export default router;
