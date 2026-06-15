import express from "express";
import {
  registerUser,
  loginUser,
  getMe,
  verifyEmail,
  resendOtp,
  forgotPassword,
  resetPassword,
  markArticleUninterested,
  deleteAllUsers,
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { rateLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

// Apply stricter rate limit of 15 requests per minute on login/register endpoints
const authRateLimit = rateLimiter({ windowMs: 60 * 1000, max: 15 });

router.post("/register", authRateLimit, registerUser);
router.post("/login", authRateLimit, loginUser);
router.post("/verify-email", authRateLimit, verifyEmail);
router.post("/resend-otp", authRateLimit, resendOtp);
router.post("/forgot-password", authRateLimit, forgotPassword);
router.post("/reset-password", authRateLimit, resetPassword);
router.post("/uninterested-article", protect, markArticleUninterested);
router.delete("/delete-all-users", authRateLimit, deleteAllUsers);
router.get("/me", protect, getMe);

export default router;
