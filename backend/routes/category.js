import express from "express";
import { addCategory, getCategories, getCategoryById, updateCategory, deleteCategory } from "../controllers/categoryController.js";
import authMiddleware, { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Admin-only routes
router.post("/", authorizeRoles("admin"), addCategory);
router.put("/:id", authorizeRoles("admin"), updateCategory);
router.delete("/:id", authorizeRoles("admin"), deleteCategory);

// Accessible by both admin and employees
router.get("/", getCategories);
router.get("/:id", getCategoryById);

export default router;
