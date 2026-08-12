import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FaEdit,
  FaTrash,
  FaPlus,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

// Enums for roles and shifts
const rolesEnum = [
  "Inventory Manager",
  "Stock Clerk",
  "Warehouse Associate",
  "Procurement Officer",
];
const shiftsEnum = ["Morning", "Afternoon", "Night"];
const userRolesEnum = ["admin", "employee"];

const Users = () => {
  const { user, token } = useAuth();

  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    role: "employee",
    jobRole: "",
    shift: "",
    isAdmin: false,
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ text: "", type: "" });
  const [searchTerm, setSearchTerm] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Fetch users from API
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data.users);
      setFilteredUsers(res.data.users);
    } catch (err) {
      showMessage(err.response?.data?.message || "Failed to fetch users", "error");
    } finally {
      setLoading(false);
    }
  };

  // Fetch users on component mount
  useEffect(() => {
    if (token) fetchUsers();
  }, [token]);

  const showMessage = (text, type = "success", duration = 3000) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), duration);
  };

  // Form validation
  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required.";
    if (!form.email.trim()) errs.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = "Invalid email format.";
    if (!form.username.trim()) errs.username = "Username is required.";
    if (!editId && !form.password.trim()) errs.password = "Password is required.";
    if (form.role === "employee") {
      if (!form.jobRole) errs.jobRole = "Job role is required.";
      if (!form.shift) errs.shift = "Shift is required.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Reset form to initial state
  const resetForm = () => {
    setEditId(null);
    setForm({
      name: "",
      email: "",
      username: "",
      password: "",
      role: "employee",
      jobRole: "",
      shift: "",
      isAdmin: false,
    });
    setErrors({});
  };

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Handle form submission for add/edit
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      let res;
      if (editId) {
        res = await axios.put(`http://localhost:3000/api/users/${editId}`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        res = await axios.post("http://localhost:3000/api/users", form, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      if (res.data.success) {
        showMessage(editId ? "User updated successfully!" : "User added successfully!");
        resetForm();
        fetchUsers();
      }
    } catch (err) {
      showMessage(err.response?.data?.message || "Something went wrong", "error");
    }
  };

  // Handle edit button click
  const handleEdit = (u) => {
    setEditId(u._id);
    setForm({ ...u, password: "" });
  };

  // Handle delete button click
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await axios.delete(`http://localhost:3000/api/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        showMessage("User deleted successfully!");
        fetchUsers();
      }
    } catch (err) {
      showMessage(err.response?.data?.message || "Failed to delete user", "error");
    }
  };

  // Handle search input changes
  const handleSearch = (e) => {
  const term = e.target.value.toLowerCase();
  setSearchTerm(term);

  // Filter users based on search term
  const filtered = users.filter((u) => {
    return (
      (u.name?.toLowerCase().includes(term)) ||
      (u.email?.toLowerCase().includes(term)) ||
      (u.username?.toLowerCase().includes(term)) ||
      (u.role?.toLowerCase().includes(term)) ||
      (u.jobRole?.toLowerCase().includes(term)) ||
      (u.shift?.toLowerCase().includes(term))
    );
  });

  setFilteredUsers(filtered);
  setCurrentPage(1);
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-100 dark:bg-gray-900 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">
        User Management
      </h1>

      {message.text && (
        <div
          className={`mb-4 px-4 py-3 rounded-lg font-medium text-sm ${
            message.type === "success"
              ? "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
              : "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Add/Edit Form */}
      {user?.role === "admin" && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-blue-600">
            {editId ? "Edit User" : "Add User"}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={form.name}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg ${
                  errors.name && "border-red-500"
                }`}
              />
              {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}
            </div>

            <div>
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg ${
                  errors.email && "border-red-500"
                }`}
              />
              {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
            </div>

            <div>
              <input
                type="text"
                name="username"
                placeholder="Username"
                value={form.username}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg ${
                  errors.username && "border-red-500"
                }`}
              />
              {errors.username && <p className="text-red-500 text-sm">{errors.username}</p>}
            </div>

            {!editId && (
              <div>
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 border rounded-lg ${
                    errors.password && "border-red-500"
                  }`}
                />
                {errors.password && (
                  <p className="text-red-500 text-sm">{errors.password}</p>
                )}
              </div>
            )}

            <div>
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg"
              >
                {userRolesEnum.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            {/* Job Role */}
            {form.role === "employee" && (
              <>
                <div>
                  <select
                    name="jobRole"
                    value={form.jobRole}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      errors.jobRole && "border-red-500"
                    }`}
                  >
                    <option value="">Select Job Role</option>
                    {rolesEnum.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  {errors.jobRole && (
                    <p className="text-red-500 text-sm">{errors.jobRole}</p>
                  )}
                </div>

                <div>
                  <select
                    name="shift"
                    value={form.shift}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      errors.shift && "border-red-500"
                    }`}
                  >
                    <option value="">Select Shift</option>
                    {shiftsEnum.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  {errors.shift && (
                    <p className="text-red-500 text-sm">{errors.shift}</p>
                  )}
                </div>
              </>
            )}

            {/* Admin Settings */}
            <div className="col-span-2 flex items-center gap-2">
              <input
                type="checkbox"
                name="isAdmin"
                checked={form.isAdmin}
                onChange={handleChange}
              />
              <label>Is Admin?</label>
            </div>

            <div className="col-span-2 flex gap-3">
              <button
                type="submit"
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
              >
                <FaPlus /> {editId ? "Update" : "Add"}
              </button>
              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Search Bar */}
      <div className="mb-4 flex justify-end">
          <input type="text" placeholder="Search users..." value={searchTerm} onChange={handleSearch} className="border px-3 py-2 rounded w-full md:w-64 bg-white dark:bg-gray-800" />
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold mb-4">All Users</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100 dark:bg-gray-700">
                <th className="p-3">#</th>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Username</th>
                <th className="p-3">Role</th>
                <th className="p-3">Job Role</th>
                <th className="p-3">Shift</th>
                <th className="p-3">Admin</th>
                {user?.role === "admin" && <th className="p-3">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-6 text-gray-500">
                    No users found
                  </td>
                </tr>
              ) : (
                currentItems.map((u, idx) => (
                  <tr key={u._id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                    <td className="p-3">{indexOfFirstItem + idx + 1}</td>
                    <td className="p-3">{u.name}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3">{u.username}</td>
                    <td className="p-3">{u.role}</td>
                    <td className="p-3">{u.jobRole || "-"}</td>
                    <td className="p-3">{u.shift || "-"}</td>
                    <td className="p-3">{u.isAdmin ? "Yes" : "No"}</td>
                    {user?.role === "admin" && (
                      <td className="p-3 flex gap-2">
                        <button
                          onClick={() => handleEdit(u)}
                          className="flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm transition"
                        >
                          <FaEdit /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(u._id)}
                          className="flex items-center gap-1 px-3 py-1 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm transition"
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
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-4 gap-2">
            <button onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} className="px-3 py-1 rounded-lg border bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600">
              <FaChevronLeft />
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
               className={`px-3 py-1 rounded-lg border ${
                      currentPage === i + 1
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-600"
                    }`}
              >
                {i + 1}
              </button>
            ))}
            <button onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))} className="px-3 py-1 rounded-lg border bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600">
              <FaChevronRight />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Users;
