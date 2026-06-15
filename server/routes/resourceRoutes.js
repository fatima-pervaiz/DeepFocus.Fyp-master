// c:/Users/HP/Downloads/deepfocus/deepfocus/server/routes/resourceRoutes.js
import express from "express";
import { searchResources } from "../controllers/resourceController.js";

const router = express.Router();

// GET /api/resources/search?q=...
router.get("/search", searchResources);

export default router;
