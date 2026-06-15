import express from "express";
import { searchController } from "../controllers/searchController.js";

const router = express.Router();

// Route unified client queries directly to searchController
router.get("/", searchController);

export default router;
