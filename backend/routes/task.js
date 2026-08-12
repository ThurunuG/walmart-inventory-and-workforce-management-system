import express from "express";
import authMiddleware, { authorizeRoles } from "../middleware/authMiddleware.js";
import {
  addTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask
} from "../controllers/taskController.js";

const router = express.Router();

// Admin: Add task
router.post("/", authMiddleware, authorizeRoles("admin"), addTask);

// Get all tasks (admin and employee)
router.get("/", authMiddleware, getTasks);

// Get task by ID
router.get("/:id", authMiddleware, getTaskById);

// Admin: Update task
router.put("/:id", authMiddleware, authorizeRoles("admin"), updateTask);

// Employee: Update task status only
router.put("/:id/status", authMiddleware, authorizeRoles("employee"), updateTaskStatus);

// Admin: Delete task
router.delete("/:id", authMiddleware, authorizeRoles("admin"), deleteTask);

export default router;
