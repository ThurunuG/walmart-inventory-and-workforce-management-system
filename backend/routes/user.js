import express from "express";
import { addUser, getUsers, getUserById, updateUser, deleteUser } from "../controllers/userController.js";
import authMiddleware, { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// Admin-only routes
router.post("/", authorizeRoles("admin"), addUser);
router.put("/:id", authorizeRoles("admin"), updateUser);
router.delete("/:id", authorizeRoles("admin"), deleteUser);

// Accessible by admin and employee
router.get("/", authorizeRoles("admin", "employee"), getUsers);
router.get("/:id", authorizeRoles("admin", "employee"), getUserById);

export default router;
