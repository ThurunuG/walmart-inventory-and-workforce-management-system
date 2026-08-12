import express from "express";
import {
  addProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import authMiddleware, { authorizeRoles } from "../middleware/authMiddleware.js";
import upload from "../config/upload.js"; 

const router = express.Router();

router.use(authMiddleware);

// Admin-only routes
// Use `upload.single("image")` to handle single file upload with field name "image"
router.post("/", authorizeRoles("admin"), upload.single("image"), addProduct);
router.put("/:id", authorizeRoles("admin"), upload.single("image"), updateProduct);
router.delete("/:id", authorizeRoles("admin"), deleteProduct);

// Accessible by admin and employee
router.get("/", getProducts);
router.get("/:id", getProductById);

export default router;
