import Product from "../models/Product.js";
import Category from "../models/Category.js";
import Transaction from "../models/Transaction.js";
import Task from "../models/Task.js";
import User from "../models/User.js";

export const getDashboardSummary = async (req, res) => {
  try {
    // KPIs 
    const totalProducts = await Product.countDocuments();
    const lowStock = await Product.countDocuments({ quantity: { $lt: 10 } });
    const totalTransactions = await Transaction.countDocuments(); 
    const activeEmployees = await User.countDocuments({ role: "employee" });
    const pendingTasks = await Task.countDocuments({ status: "Pending" });

    // Chart 1: Inventory by Category
    const categories = await Category.find({});
    const inventoryByCategory = await Product.aggregate([
      {
        $group: {
          _id: "$categoryId",
          totalQuantity: { $sum: "$quantity" }
        }
      }
    ]);

    // Map aggregated quantities to all categories
    const inventoryChartData = categories.map(cat => {
      const found = inventoryByCategory.find(item => item._id.toString() === cat._id.toString());
      return {
        category: cat.name,
        totalQuantity: found ? found.totalQuantity : 0
      };
    });

    // Chart 2: Tasks by Status
    const statuses = ["Pending", "In Progress", "Completed", "Cancelled"];
    const tasksByStatus = {};
    for (let status of statuses) {
      tasksByStatus[status] = await Task.countDocuments({ status });
    }

    res.json({
      kpis: {
        totalProducts,
        lowStock,
        totalTransactions,
        activeEmployees,
        pendingTasks
      },
      charts: {
        inventoryByCategory: inventoryChartData,
        tasksByStatus
      }
    });

  } catch (err) {
    res.status(500).json({ 
      message: "Error fetching dashboard summary", 
      error: err.message 
    });
  }
};
