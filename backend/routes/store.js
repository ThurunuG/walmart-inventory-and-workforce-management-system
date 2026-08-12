import express from "express";
import { addStore, getStores, getStoreById, updateStore, deleteStore } from "../controllers/storeController.js";
import authMiddleware, { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// Admin-only routes
router.post("/", authorizeRoles("admin"), addStore);
router.put("/:id", authorizeRoles("admin"), updateStore);
router.delete("/:id", authorizeRoles("admin"), deleteStore);

// Accessible by admin and employee
router.get("/", getStores);
router.get("/:id", getStoreById);

export default router;
