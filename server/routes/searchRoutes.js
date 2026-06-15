import express from "express";
import { searchController } from "../controllers/searchController.js";

const router = express.Router();

// GET /api/search/
router.get("/", searchController);

// GET /api/search/search?q=...
router.get("/search", searchController);

export default router;
