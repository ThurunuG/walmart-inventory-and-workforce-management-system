import express from "express";
import {
  addTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction
} from "../controllers/transactionController.js";
import authMiddleware, { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();
router.use(authMiddleware);

// Routes for all authenticated users (read access)
router.get("/", getTransactions);
router.get("/:id", getTransactionById);

// Admin routes: full CRUD
router.post("/admin", authorizeRoles("admin"), addTransaction);
router.put("/admin/:id", authorizeRoles("admin"), updateTransaction);
router.delete("/admin/:id", authorizeRoles("admin"), deleteTransaction);

// Employee routes: create & limited update
router.post("/employee", authorizeRoles("employee"), addTransaction);
router.put("/employee/:id", authorizeRoles("employee"), updateTransaction); 

export default router;
