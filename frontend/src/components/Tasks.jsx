import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaEdit, FaTrash, FaPlus, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const Tasks = () => {
  const { user, token } = useAuth();

  const taskTitles = ["Inventory Audit", "Stock Replenishment", "Stock Organization", "Quality Inspection"];
  const taskPriorities = ["High", "Medium", "Low"]; 

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [status, setStatus] = useState("Pending");

  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ text: "", type: "" });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch tasks
  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3000/api/tasks", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const fetchedTasks = Array.isArray(res.data.tasks) ? res.data.tasks : [];
      setTasks(fetchedTasks);
    } catch (err) {
      showMessage(err.response?.data?.message || "Failed to fetch tasks", "error");
    } finally {
      setLoading(false);
    }
  };

  // Fetch users
  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(Array.isArray(res.data.users) ? res.data.users : []);
    } catch (err) {
      console.error("Failed to fetch users:", err.message);
    }
  };

  useEffect(() => {
    if (token) {
      fetchTasks();
      fetchUsers();
    }
  }, [token]);

  // Custom alert
  const showMessage = (text, type = "success", duration = 3000) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), duration);
  };

  // Validation
  const validate = () => {
    const errs = {};
    if (!title) errs.title = "Title is required.";
    if (!description.trim()) errs.description = "Description is required.";
    if (!assignedTo) errs.assignedTo = "Assigned user is required.";
    if (!jobRole.trim()) errs.jobRole = "Job role is required.";
    if (!priority) errs.priority = "Priority is required.";
    if (!status) errs.status = "Status is required.";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Reset form
  const resetForm = () => {
    setEditId(null);
    setTitle("");
    setDescription("");
    setAssignedTo("");
    setJobRole("");
    setPriority("Medium");
    setStatus("Pending");
    setErrors({});
  };

  // Add/update task (Admin only)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const payload = { title, description, assignedTo, jobRole, priority, status };

      let res;

      if (editId) {
        res = await axios.put(`http://localhost:3000/api/tasks/${editId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        res = await axios.post("http://localhost:3000/api/tasks", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      if (res.data.success) {
        showMessage(editId ? "Task updated successfully!" : "Task added successfully!");
        resetForm();
        fetchTasks();
      }
    } catch (err) {
      showMessage(err.response?.data?.message || "Something went wrong. Try again.", "error");
    }
  };

  // Delete task (Admin only)
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      const res = await axios.delete(`http://localhost:3000/api/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        showMessage("Task deleted successfully!");
        fetchTasks();
      }
    } catch (err) {
      showMessage(err.response?.data?.message || "Failed to delete task.", "error");
    }
  };

  // Employee: update status
  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const res = await axios.put(
        `http://localhost:3000/api/tasks/${taskId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        showMessage("Status updated successfully!");
        fetchTasks();
      }
    } catch (err) {
      console.error("Status update error:", err.response?.data || err.message);
      showMessage(err.response?.data?.message || "Failed to update status.", "error");
    }
  };


  // Filter assignedTo by jobRole
  const filteredUsersByJobRole = users.filter((u) => u.jobRole === jobRole);

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = tasks
  .filter((t) => {
    const term = searchTerm.toLowerCase();
    return (
      t.title?.toLowerCase().includes(term) ||
      t.description?.toLowerCase().includes(term) ||
      t.jobRole?.toLowerCase().includes(term) ||
      t.status?.toLowerCase().includes(term) ||
      t.assignedTo?.name?.toLowerCase().includes(term) ||
      t.priority?.toLowerCase().includes(term)
    );
  })
  .slice(indexOfFirstItem, indexOfLastItem);


  const totalPages = Math.ceil(tasks.length / itemsPerPage);

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    );

  return (
    <div className="p-6 bg-gray-100 dark:bg-gray-900 min-h-screen">
  <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">Task Management</h1>

  {/* Message */}
  {message.text && (
    <div
      className={`mb-4 px-4 py-3 rounded-lg font-medium text-sm transition-all ${
        message.type === "success"
          ? "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
          : "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100"
      }`}
    >
      {message.text}
    </div>
  )}

  {/* Search */}
  <div className="mb-4 flex justify-end">
    <input
      type="text"
      placeholder="Search tasks..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      className="border px-3 py-2 rounded w-full md:w-64 bg-white dark:bg-gray-800"
    />
  </div>

  {/* Admin Form (two-column layout) */}
  {user?.role === "admin" && (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 mb-6">
      <h2 className="text-xl font-semibold mb-4 text-blue-600 dark:text-blue-400">
        {editId ? "Edit Task" : "Add Task"}
      </h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* Task Title */}
        <div className="flex flex-col">
          <input
            type="text"
            placeholder="Task Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg ${errors.title && "border-red-500"}`}
          />
          {errors.title && <p className="text-red-500 text-sm">{errors.title}</p>}
        </div>
        <div className="flex flex-col">
          <textarea
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg ${
                errors.description && "border-red-500"
              }`}
          />
          {errors.description && <p className="text-red-500 text-sm">{errors.description}</p>}
        </div>
        {/* Job Role */}
        <div className="flex flex-col">
          <select
            value={jobRole}
            onChange={(e) => {
              setJobRole(e.target.value);
              setAssignedTo("");
            }}
            className={`w-full px-4 py-2 border rounded-lg ${errors.jobRole && "border-red-500"}`}
          >
          <option value="">Select Job Role</option>
          <option value="Inventory Manager">Inventory Manager</option>
          <option value="Stock Clerk">Stock Clerk</option>
          <option value="Warehouse Associate">Warehouse Associate</option>
          <option value="Procurement Officer">Procurement Officer</option>
          </select>
          {errors.jobRole && <p className="text-red-500 text-sm">{errors.jobRole}</p>}
        </div>
        {/* Assigned To */}
        <div className="flex flex-col">
          <select
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg ${errors.assignedTo && "border-red-500"}`}
          >
          <option value="">Select Employee</option>
          {filteredUsersByJobRole.map((u) => (
            <option key={u._id} value={u._id}>{u.name}</option>
          ))}
          </select>
          {errors.assignedTo && <p className="text-red-500 text-sm">{errors.assignedTo}</p>}
        </div>
        {/* Priority */}
        <div className="flex flex-col">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg ${errors.priority && "border-red-500"}`}
          >
          <option value="">Select Priority</option>
          {taskPriorities.map((p, idx) => (
            <option key={idx} value={p}>{p}</option>
          ))}
          </select>
          {errors.priority && <p className="text-red-500 text-sm">{errors.priority}</p>}
        </div>
        {/* Status */}
        <div className="flex flex-col">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg"
          >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
          </select>
        </div>
        {/* Submit Buttons (full width) */}
        <div className="flex gap-3 md:col-span-2">
          <button
            type="submit"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all"
          >
            <FaPlus /> {editId ? "Update" : "Add"}
          </button>
          {editId && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-all"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  )}
  {/* Tasks Table */}
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
    <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">All Tasks</h2>
    <div className="overflow-x-auto">
      <table className="w-full table-fixed text-sm">
        <thead>
          <tr className="bg-gray-100 dark:bg-gray-700">
            <th className="p-2 w-6 text-center">#</th>
            <th className="p-2 w-24 text-left">Title</th>
            <th className="p-2 w-48 text-left">Description</th>
            <th className="p-2 w-28 text-left">Assigned To</th>
            <th className="p-2 w-28 text-left">Job Role</th>
            <th className="p-2 w-20 text-center">Priority</th>
            <th className="p-2 w-20 text-center">Status</th>
            {user?.role === "admin" && <th className="p-2 w-32 text-center">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {currentItems.length === 0 ? (
            <tr>
              <td colSpan={user?.role === "admin" ? 8 : 7} className="text-center py-4">
                No tasks found
              </td>
            </tr>
          ) : (
            currentItems.map((t, idx) => (
              <tr key={t._id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                <td className="p-2 text-center">{indexOfFirstItem + idx + 1}</td>
                <td className="p-2 break-words max-w-[12rem]" title={t.title}>{t.title}</td>
                <td className="p-2 break-words max-w-[24rem]" title={t.description}>{t.description}</td>
                <td className="p-2 break-words max-w-[12rem]" title={t.assignedTo?.name || "N/A"}>{t.assignedTo?.name || "N/A"}</td>
                <td className="p-2 break-words max-w-[12rem]" title={t.jobRole}>{t.jobRole}</td>
                <td className="p-2 text-center">
                  <span
                    className={`px-2 py-1 rounded-full text-white text-xs ${
                      t.priority === "High"
                        ? "bg-red-500"
                        : t.priority === "Medium"
                        ? "bg-yellow-500"
                        : "bg-green-500"
                    }`}
                  >
                    {t.priority}
                  </span>
                </td>
                <td className="p-2 text-center">
                  {user?.role === "employee" ? (
                    <select
                      value={t.status}
                      onChange={(e) => handleStatusChange(t._id, e.target.value)}
                      className="w-full px-1 py-1 rounded-lg bg-blue-600 text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-400 hover:bg-blue-700"
                      style={{ color: "white" }}
                    >
                      <option style={{ color: "black", backgroundColor: "white" }} value="Pending">Pending</option>
                      <option style={{ color: "black", backgroundColor: "white" }} value="In Progress">In Progress</option>
                      <option style={{ color: "black", backgroundColor: "white" }} value="Completed">Completed</option>
                      <option style={{ color: "black", backgroundColor: "white" }} value="Cancelled">Cancelled</option>
                    </select>
                  ) : (
                    t.status
                  )}
                </td>
                {user?.role === "admin" && (
                  <td className="p-2 text-center flex justify-center gap-1">
                    <button
                      onClick={() => {
                        setEditId(t._id);
                        setTitle(t.title);
                        setDescription(t.description);
                        setAssignedTo(t.assignedTo?._id || "");
                        setJobRole(t.jobRole);
                        setStatus(t.status);
                      }}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-xs"
                    >
                      <FaEdit /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(t._id)}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs"
                    >
                      <FaTrash /> Delete
                    </button>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-4 gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            className="px-3 py-1 rounded-lg border bg-gray-200 hover:bg-gray-300"
          >
            <FaChevronLeft />
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={`px-3 py-1 rounded-lg border ${
                currentPage === i + 1
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-800 border-gray-300"
              }`}
            >
              {i + 1}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            className="px-3 py-1 rounded-lg border bg-gray-200 hover:bg-gray-300"
          >
            <FaChevronRight />
          </button>
        </div>
      )}
    </div>
  </div>
</div>

  );
};

export default Tasks;
