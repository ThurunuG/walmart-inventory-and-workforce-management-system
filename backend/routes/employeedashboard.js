import express from "express";
import {
  getEmployeeSummary,
} from "../controllers/employeeDashboardController.js";
import authMiddleware, { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all routes with authentication
router.use(authMiddleware);

// Employee-specific routes
router.get("/summary", authorizeRoles("employee"), getEmployeeSummary);

export default router;
