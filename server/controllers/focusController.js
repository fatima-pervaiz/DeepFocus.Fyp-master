import FocusSession from "../models/FocusSession.js";
import SearchHistory from "../models/SearchHistory.js";
import Task from "../models/Task.js";
import { isDbConnected } from "../config/db.js";
import { getMockFocusStats, saveMockFocusSession } from "../utils/mockDb.js";

// @desc    Log a completed focus session
// @route   POST /api/focus/session
// @access  Private
export const createFocusSession = async (req, res, next) => {
  try {
    const { duration, subject } = req.body;

    if (!duration || Number(duration) <= 0) {
      res.status(400);
      throw new Error("Focus duration is required and must be greater than zero");
    }

    if (isDbConnected) {
      const session = await FocusSession.create({
        userId: req.user._id,
        duration: Number(duration),
        subject: subject || "General Learning",
      });
      return res.status(201).json(session);
    } else {
      // Mock Fallback
      const session = saveMockFocusSession(req.user._id, Number(duration), subject);
      return res.status(201).json(session);
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get focus analytics and weekly stats
// @route   GET /api/focus/stats
// @access  Private
export const getFocusStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    if (isDbConnected) {
      // 1. Total focus time (sum of all focus sessions)
      const totalSessionsRes = await FocusSession.aggregate([
        { $match: { userId } },
        { $group: { _id: null, totalMinutes: { $sum: "$duration" }, count: { $sum: 1 } } },
      ]);

      const totalMinutes = totalSessionsRes[0]?.totalMinutes || 0;
      const focusSessionsCount = totalSessionsRes[0]?.count || 0;

      // 2. Weekly statistics: aggregate focus time for the last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      const weeklySessions = await FocusSession.aggregate([
        {
          $match: {
            userId,
            createdAt: { $gte: sevenDaysAgo },
          },
        },
        {
          $group: {
            _id: { $dayOfWeek: "$createdAt" }, // 1 = Sunday, 2 = Monday, etc.
            totalHours: { $sum: { $divide: ["$duration", 60] } },
          },
        },
      ]);

      const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const weeklyActivity = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((dayName) => {
        const dayCode = WEEK_DAYS.indexOf(dayName) + 1;
        const match = weeklySessions.find((s) => s._id === dayCode);
        return {
          day: dayName,
          hours: match ? parseFloat(match.totalHours.toFixed(1)) : 0,
        };
      });

      // 3. Most searched topics (top 5) from search history
      const topSearched = await SearchHistory.aggregate([
        { $match: { userId } },
        { $group: { _id: { $toLower: "$query" }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]);

      // 4. Completed tasks count
      const completedTasksCount = await Task.countDocuments({ userId, completed: true });

      return res.status(200).json({
        focusSessions: focusSessionsCount,
        totalMinutes,
        tasksCompleted: completedTasksCount,
        streak: focusSessionsCount ? Math.min(focusSessionsCount, 7) : 0,
        weeklyActivity,
        topTopics: topSearched.map((topic) => ({
          query: topic._id,
          count: topic.count,
        })),
      });
    } else {
      // Mock Fallback
      const stats = getMockFocusStats(userId);
      return res.status(200).json(stats);
    }
  } catch (error) {
    next(error);
  }
};
