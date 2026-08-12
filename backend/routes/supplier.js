import express from "express";
import { addSupplier, getSuppliers, getSupplierById, updateSupplier, deleteSupplier } from "../controllers/supplierController.js";
import authMiddleware, { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// Admin-only routes
router.post("/", authorizeRoles("admin"), addSupplier);
router.put("/:id", authorizeRoles("admin"), updateSupplier);
router.delete("/:id", authorizeRoles("admin"), deleteSupplier);

// Accessible by both admin and employee
router.get("/", getSuppliers);
router.get("/:id", getSupplierById);

export default router;
