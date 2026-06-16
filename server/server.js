import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { existsSync } from "fs";
import connectDB from "./config/db.js";
import searchRoutes from "./routes/searchRoutes.js";
import learnSearchRoutes from "./routes/learnSearchRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import focusRoutes from "./routes/focusRoutes.js";
import resourceRoutes from "./routes/resourceRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { hasGoogleCse } from "./services/serpService.js";
import { isEmailConfigured } from "./services/emailService.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const envLocalPath = join(__dirname, ".env.local");
const envPath = join(__dirname, ".env");
dotenv.config({ path: existsSync(envLocalPath) ? envLocalPath : envPath });

// Validate JWT secret early so auth never becomes “half-working” between runs
try {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET missing");
  }
} catch (e) {
  console.error("❌ JWT_SECRET is required for stable auth. Set it in server/.env (or environment variables).", e.message);
}

// Connect to MongoDB
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// Main App API Routes
app.use("/api/search", searchRoutes);
app.use("/api/learn-search", learnSearchRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/focus", focusRoutes);
app.use("/api/resources", resourceRoutes);

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: Date.now(),
    env: {
      youtubeConfigured: !!process.env.YOUTUBE_API_KEY,
      googleCseConfigured: hasGoogleCse(),
      mongodbConfigured: !!process.env.MONGODB_URI,
      openaiConfigured: !!process.env.OPENAI_API_KEY,
      emailConfigured: isEmailConfigured(),
    },
  });
});

// Global Error Handler Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log("📺 YouTube configured:", !!process.env.YOUTUBE_API_KEY);
  console.log("🔍 Google CSE configured:", hasGoogleCse());
  console.log("🧠 OpenAI configured:", !!process.env.OPENAI_API_KEY);
  console.log("✉️ Email OTP configured:", isEmailConfigured());
});
