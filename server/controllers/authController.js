import jwt from "jsonwebtoken";
import User from "../models/User.js";

import { isDbConnected } from "../config/db.js";
import { createMockUser, findMockUserByEmailOrUsername, mockUsers } from "../utils/mockDb.js";
import bcrypt from "bcryptjs";
import { sendOtpEmail } from "../services/emailService.js";
import { getJwtSecret } from "../utils/jwtSecret.js";
const generateToken = (id) => {
  // Generate a JWT token using secret from environment or default
  const secret = getJwtSecret();
  // Token expires in 30 days
  return jwt.sign({ id }, secret, { expiresIn: "30d" });

};

const validatePassword = (password) => {
  // Relaxed validation: only require at least 6 characters.
  return typeof password === 'string' && password.length >= 6;
};

const suggestStrongPassword = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

// Generate 6-digit OTP
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    if (!validatePassword(password)) {
      res.status(400);
      throw new Error("Password must be at least 6 characters long.");
    }

    const otp = generateOtp();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    if (isDbConnected) {
      // Check if user exists
      const userExists = await User.findOne({ $or: [{ email }, { username }] });
      if (userExists) {
        res.status(400);
        throw new Error("User with that email or username already exists");
      }

      // Create user
      const user = await User.create({
        username,
        email,
        password,
        isVerified: false,
        otp,
        otpExpires,
      });

      if (user) {
        const emailSent = await sendOtpEmail(user.email, otp, "Account Verification");
        console.log(`[Register] Verification OTP sent to ${user.email}. Success: ${emailSent}`);

        if (!emailSent) {
          await User.findByIdAndDelete(user._id);
          res.status(500);
          throw new Error(
            "Could not send verification email. Please try again in a moment or contact support."
          );
        }

        return res.status(201).json({
          message: "Registration successful. Please check your email for the verification OTP.",
          email: user.email,
          requiresVerification: true,
        });
      }
    } 
      // Demo mode fallback removed to enforce real DB usage. If DB is disconnected, return service unavailable.
      if (!isDbConnected) {
        res.status(503);
        throw new Error("Service unavailable: database connection required.");
      }


    res.status(400);
    throw new Error("Invalid user data received");
  } catch (error) {
    next(error);
  }
};

// @desc    Delete all users (dev-only)
// @route   DELETE /api/auth/delete-all-users
// @access  Public in development only
export const deleteAllUsers = async (req, res, next) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      res.status(403);
      throw new Error('Forbidden in production');
    }

    if (!isDbConnected) {
      res.status(503);
      throw new Error('Service unavailable: database connection required.');
    }

    await User.deleteMany({});
    return res.status(200).json({ message: 'All users have been removed.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  try {
    const { emailOrUsername, password } = req.body;

    if (!emailOrUsername || !password) {
      res.status(400);
      throw new Error("Please provide email/username and password");
    }

    if (isDbConnected) {
      // Find user by email or username
      const user = await User.findOne({
        $or: [
          { email: emailOrUsername.toLowerCase() },
          { username: emailOrUsername },
        ],
      });

      if (user && (await user.matchPassword(password))) {
        // Check if verified
        if (!user.isVerified) {
          // Resend verification code
          const otp = generateOtp();
          user.otp = otp;
          user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
          await user.save();
          const emailSent = await sendOtpEmail(user.email, otp, "Account Verification");
          if (!emailSent) {
            res.status(500);
            throw new Error("Could not send verification email. Please use Resend OTP on the verify page.");
          }

          return res.status(403).json({
            message: "Account not verified. Verification OTP sent to your email.",
            email: user.email,
            requiresVerification: true,
          });
        }

        return res.json({
          _id: user.id,
          username: user.username,
          email: user.email,
          token: generateToken(user._id),
        });
      }

      res.status(401);
      throw new Error("Invalid credentials");
    }

    // Offline Demo Mode Fallback removed. If DB is disconnected, reject login.
    res.status(503);
    throw new Error("Service unavailable: database connection required.");
  } catch (error) {
    next(error);
  }
};


// @desc    Verify email address using OTP
// @route   POST /api/auth/verify-email
// @access  Public
export const verifyEmail = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const normalizedOtp = String(otp ?? "").trim();

    if (!email || !normalizedOtp) {
      res.status(400);
      throw new Error("Please provide email and OTP code");
    }

    if (isDbConnected) {
      const user = await User.findOne({ email: email.toLowerCase().trim() });
      if (!user) {
        res.status(404);
        throw new Error("User not found");
      }

      if (user.isVerified) {
        return res.status(200).json({
          message: "Email is already verified",
          _id: user.id,
          username: user.username,
          email: user.email,
          token: generateToken(user._id),
        });
      }

      if (String(user.otp) !== normalizedOtp || new Date() > user.otpExpires) {
        res.status(400);
        throw new Error("Invalid or expired OTP code");
      }

      user.isVerified = true;
      user.otp = null;
      user.otpExpires = null;
      await user.save();

      return res.status(200).json({
        message: "Email verified successfully",
        _id: user.id,
        username: user.username,
        email: user.email,
        token: generateToken(user._id),
        demoMode: false,
      });
    } else {
      res.status(503);
      throw new Error("Service unavailable: database connection required.");
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Resend verification OTP
// @route   POST /api/auth/resend-otp
// @access  Public
export const resendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400);
      throw new Error("Please provide an email address");
    }

    const otp = generateOtp();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    if (isDbConnected) {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        res.status(404);
        throw new Error("User not found");
      }

      user.otp = otp;
      user.otpExpires = otpExpires;
      await user.save();

      const emailSent = await sendOtpEmail(user.email, otp, "Account Verification");
      if (!emailSent) {
        res.status(500);
        throw new Error("Failed to send verification OTP email. Please try again.");
      }

      return res.status(200).json({ message: "OTP sent successfully" });
    } else {
      res.status(503);
      throw new Error("Service unavailable: database connection required.");
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Initiate forgot password (send code)
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400);
      throw new Error("Please provide email address");
    }

    const otp = generateOtp();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    if (isDbConnected) {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        res.status(404);
        throw new Error("User with this email does not exist");
      }

      user.otp = otp;
      user.otpExpires = otpExpires;
      await user.save();

      const emailSent = await sendOtpEmail(user.email, otp, "Password Reset");
      if (!emailSent) {
        res.status(500);
        throw new Error("Failed to send password reset OTP email. Please check your credentials or try again.");
      }

      return res.status(200).json({
        message: "Password reset OTP sent to your email",
        email: user.email,
      });
    } else {
      res.status(503);
      throw new Error("Service unavailable: database connection required.");
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password using OTP
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;
    const normalizedOtp = String(otp ?? "").trim();

    if (!email || !normalizedOtp || !newPassword) {
      res.status(400);
      throw new Error("Please provide email, OTP, and new password");
    }

      if (newPassword.length < 8 || !validatePassword(newPassword)) {
        res.status(400);
        throw new Error("New password must be at least 8 characters, include uppercase, lowercase, number, and special character. Suggested: " + suggestStrongPassword());
      }

    if (isDbConnected) {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        res.status(404);
        throw new Error("User not found");
      }

      if (String(user.otp) !== normalizedOtp || new Date() > user.otpExpires) {
        res.status(400);
        throw new Error("Invalid or expired OTP code");
      }

      // Password hashing happens automatically in UserSchema pre-save
      user.password = newPassword;
      user.otp = null;
      user.otpExpires = null;
      await user.save();

      return res.status(200).json({ message: "Password reset successful" });
    } else {
      res.status(503);
      throw new Error("Service unavailable: database connection required.");
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Mark article as uninterested
// @route   POST /api/auth/uninterested-article
// @access  Private
export const markArticleUninterested = async (req, res, next) => {

  try {
    const { url } = req.body;
    if (!url) {
      res.status(400);
      throw new Error("Article URL is required");
    }

    if (isDbConnected) {
      const user = await User.findById(req.user._id);
      if (!user) {
        res.status(404);
        throw new Error("User not found");
      }

      if (!user.uninterestedArticles) {
        user.uninterestedArticles = [];
      }

      if (!user.uninterestedArticles.includes(url)) {
        user.uninterestedArticles.push(url);
        await user.save();
      }

      return res.status(200).json({
        message: "Article marked as uninterested",
        uninterestedArticles: user.uninterestedArticles,
      });
    } else {
      // Mock DB Fallback
      const user = findMockUserById(req.user._id || req.user.id);
      if (!user) {
        res.status(404);
        throw new Error("User not found in demo store");
      }

      if (!user.uninterestedArticles) {
        user.uninterestedArticles = [];
      }

      if (!user.uninterestedArticles.includes(url)) {
        user.uninterestedArticles.push(url);
      }

      return res.status(200).json({
        message: "Article marked as uninterested (Demo)",
        uninterestedArticles: user.uninterestedArticles,
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    res.status(200).json(req.user);
  } catch (error) {
    next(error);
  }
};
  
