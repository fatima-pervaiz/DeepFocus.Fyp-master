import Task from "../models/Task.js";
import { isDbConnected } from "../config/db.js";
import {
  getMockTasksForUser,
  createMockTask,
  updateMockTask,
  deleteMockTask,
  clearCompletedMockTasks,
} from "../utils/mockDb.js";

// @desc    Get user tasks
// @route   GET /api/tasks
// @access  Private
export const getTasks = async (req, res, next) => {
  try {
    if (isDbConnected) {
      const tasks = await Task.find({ userId: req.user._id }).sort({ createdAt: -1 });
      return res.status(200).json(tasks);
    } else {
      // Mock Fallback
      const tasks = getMockTasksForUser(req.user._id);
      return res.status(200).json(tasks);
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
export const createTask = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      res.status(400);
      throw new Error("Task text cannot be empty");
    }

    if (isDbConnected) {
      const task = await Task.create({
        userId: req.user._id,
        text: text.trim(),
      });
      return res.status(201).json(task);
    } else {
      // Mock Fallback
      const task = createMockTask(req.user._id, text.trim());
      return res.status(201).json(task);
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update a task (toggle completion or change text)
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { text, completed } = req.body;

    if (isDbConnected) {
      const task = await Task.findOne({ _id: id, userId: req.user._id });

      if (!task) {
        res.status(404);
        throw new Error("Task not found or unauthorized");
      }

      if (text !== undefined) task.text = text.trim();
      if (completed !== undefined) task.completed = completed;

      const updatedTask = await task.save();
      return res.status(200).json(updatedTask);
    } else {
      // Mock Fallback
      const updated = updateMockTask(id, {
        ...(text !== undefined && { text: text.trim() }),
        ...(completed !== undefined && { completed })
      });

      if (!updated) {
        res.status(404);
        throw new Error("Task not found in demo store");
      }

      return res.status(200).json(updated);
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isDbConnected) {
      const task = await Task.findOneAndDelete({ _id: id, userId: req.user._id });

      if (!task) {
        res.status(404);
        throw new Error("Task not found or unauthorized");
      }

      return res.status(200).json({ status: "success", message: "Task deleted successfully" });
    } else {
      // Mock Fallback
      const deleted = deleteMockTask(id);
      if (!deleted) {
        res.status(404);
        throw new Error("Task not found in demo store");
      }
      return res.status(200).json({ status: "success", message: "Task deleted from demo store" });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Clear completed tasks
// @route   DELETE /api/tasks/clear/completed
// @access  Private
export const clearCompletedTasks = async (req, res, next) => {
  try {
    if (isDbConnected) {
      await Task.deleteMany({ userId: req.user._id, completed: true });
      return res.status(200).json({ status: "success", message: "Completed tasks cleared" });
    } else {
      // Mock Fallback
      clearCompletedMockTasks(req.user._id);
      return res.status(200).json({ status: "success", message: "Completed tasks cleared from demo store" });
    }
  } catch (error) {
    next(error);
  }
};
