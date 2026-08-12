import express from "express";
import { getDashboardSummary } from "../controllers/dashboardController.js";
import authMiddleware, { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Apply authentication middleware to all routes in this router
router.use(authMiddleware);

// Route to get dashboard summary, accessible only by admin users
router.get("/summary", authorizeRoles("admin"), getDashboardSummary);

export default router;
