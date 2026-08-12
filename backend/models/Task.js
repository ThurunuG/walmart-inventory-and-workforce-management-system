import mongoose from "mongoose";

// Enumerations for task status and priority
const taskStatusEnum = ["Pending", "In Progress", "Completed", "Cancelled"];
const taskPriorityEnum = ["High", "Medium", "Low"];

// Task schema
const taskSchema = new mongoose.Schema(
  {
    taskId: { type: String, required: true, unique: true }, 
    title: { type: String, required: true },               
    description: { type: String, required: true },
    jobRole: { type: String, required: true },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    }, 
    priority: {
      type: String,
      enum: taskPriorityEnum,
      default: "Medium",
      required: true,
    },
    status: {
      type: String,
      enum: taskStatusEnum,
      default: "Pending",
      required: true,
    },
  },
  { timestamps: true, versionKey: false }
);

const Task = mongoose.model("Task", taskSchema);
export default Task;
