import express from "express";
import { addBrand, getBrands, getBrandById, updateBrand, deleteBrand } from "../controllers/brandController.js";
import authMiddleware, { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Admin-only routes
router.post("/", authorizeRoles("admin"), addBrand);
router.put("/:id", authorizeRoles("admin"), updateBrand);
router.delete("/:id", authorizeRoles("admin"), deleteBrand);

// Accessible by both admin and employees
router.get("/", getBrands);
router.get("/:id", getBrandById);

export default router;
