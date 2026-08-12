import Task from "../models/Task.js";
import User from "../models/User.js";

// Generate custom taskId 
const generateTaskId = async () => {
  const tasks = await Task.find({}, { taskId: 1 });
  let maxId = 0;

  tasks.forEach(task => {
    const num = parseInt(task.taskId.replace(/^\D+/g, "")) || 0;
    if (num > maxId) maxId = num;
  });

  const newIdNum = maxId + 1;
  return "task" + newIdNum.toString().padStart(3, "0");
};

// Add Task (Admin)
export const addTask = async (req, res) => {
  try {
    const { title, description, assignedTo, jobRole, status, priority } = req.body;

    if (!title || !description || !assignedTo || !jobRole) {
      return res.status(400).json({
        success: false,
        message: "Title, description, assignedTo, and jobRole are required."
      });
    }

    const user = await User.findById(assignedTo);
    if (!user) return res.status(404).json({ success: false, message: "Assigned user not found." });

    const taskId = await generateTaskId();
    const task = new Task({
      taskId,
      title: title.trim(),
      description: description.trim(),
      assignedTo,
      jobRole: jobRole.trim(),
      status: status ? status.trim() : "Pending",
      priority: priority ? priority.trim() : "Medium" 
    });

    await task.save();
    res.status(201).json({ success: true, task });
  } catch (err) {
    console.error("Add Task Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get all tasks (Admin & Employee)
export const getTasks = async (req, res) => {
  try {
    let tasks;

    if (req.user.role === "admin") {
      tasks = await Task.find().populate("assignedTo", "userId name username");
    } else {
      tasks = await Task.find({ assignedTo: req.user._id })
        .populate("assignedTo", "userId name username");
    }

    res.status(200).json({ success: true, tasks });
  } catch (err) {
    console.error("Get Tasks Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get task by ID
export const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findById(id).populate("assignedTo", "userId name username");
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });

    res.status(200).json({ success: true, task });
  } catch (err) {
    console.error("Get Task Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Update task (Admin: full update)
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };

    if (updates.title) updates.title = updates.title.trim();
    if (updates.description) updates.description = updates.description.trim();
    if (updates.jobRole) updates.jobRole = updates.jobRole.trim();
    if (updates.status) updates.status = updates.status.trim();
    if (updates.priority) updates.priority = updates.priority.trim();

    const updatedTask = await Task.findByIdAndUpdate(id, updates, { new: true });
    if (!updatedTask) return res.status(404).json({ success: false, message: "Task not found" });

    res.status(200).json({ success: true, task: updatedTask });
  } catch (err) {
    console.error("Update Task Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Update task status only (Employee)
export const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) return res.status(400).json({ success: false, message: "Status is required" });

    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });

    if (!task.assignedTo || task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "You can only update your assigned tasks" });
    }

    task.status = status.trim();
    await task.save();

    res.status(200).json({ success: true, task });
  } catch (err) {
    console.error("Update Task Status Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Delete task (Admin)
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Task.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, message: "Task not found" });

    res.status(200).json({ success: true, message: "Task deleted successfully" });
  } catch (err) {
    console.error("Delete Task Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
