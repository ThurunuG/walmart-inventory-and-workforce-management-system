import Task from "../models/Task.js";
import Transaction from "../models/Transaction.js";

export const getEmployeeSummary = async (req, res) => {
  try {
    const userId = req.user._id;

    // KPIs
    const totalTasks = await Task.countDocuments({ assignedTo: userId });
    const pendingTasks = await Task.countDocuments({ assignedTo: userId, status: "Pending" });
    const inProgressTasks = await Task.countDocuments({ assignedTo: userId, status: "In Progress" });
    const completedTasks = await Task.countDocuments({ assignedTo: userId, status: "Completed" });
    const totalTransactions = await Transaction.countDocuments({ employeeId: userId });

    // Tasks by Status
    const tasksByStatus = {
      Pending: pendingTasks,
      "In Progress": inProgressTasks,
      Completed: completedTasks
    };

    // Transactions by Type
    const transactionsByTypeAgg = await Transaction.aggregate([
      { $match: { employeeId: userId } },
      {
        $group: {
          _id: "$transactionType",
          count: { $sum: 1 }
        }
      }
    ]);
    const transactionsByType = {};
    transactionsByTypeAgg.forEach(t => { transactionsByType[t._id] = t.count; });

    // Pending & In Progress tasks list
    const tasks = await Task.find({
      assignedTo: userId,
      status: { $in: ["Pending", "In Progress"] }
    })
      .sort({ createdAt: -1 })
      .select("taskId title description status jobRole createdAt");

    res.status(200).json({
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      totalTransactions,
      tasksByStatus,
      transactionsByType,
      tasks 
    });

  } catch (err) {
    console.error("Get Employee Summary Error:", err.message);
    res.status(500).json({
      message: "Error fetching employee summary",
      error: err.message,
    });
  }
};
