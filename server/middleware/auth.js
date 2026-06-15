import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { isDbConnected } from "../config/db.js";
import { findMockUserById } from "../utils/mockDb.js";

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Get token from header (Bearer <token>)
      token = req.headers.authorization.split(" ")[1];

      // Verify token
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "deepfocus_jwt_secret_fallback"
      );

      // Get user from token, exclude password
      if (isDbConnected) {
        req.user = await User.findById(decoded.id).select("-password");
      } else {
        // Falling back to local in-memory mockDB
        const mockUser = findMockUserById(decoded.id);
        if (mockUser) {
          // Remove password field to simulate database behavior
          const { password, ...userWithoutPassword } = mockUser;
          req.user = userWithoutPassword;
        } else {
          req.user = null;
        }
      }

      if (!req.user) {
        return res.status(401).json({
          status: "error",
          message: "Not authorized, user not found",
        });
      }

      next();
    } catch (error) {
      console.error("[AuthMiddleware] Error:", error.message);
      return res.status(401).json({
        status: "error",
        message: "Not authorized, token validation failed",
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      status: "error",
      message: "Not authorized, no bearer token supplied in Authorization header",
    });
  }
};

