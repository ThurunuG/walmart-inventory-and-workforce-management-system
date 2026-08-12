import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaEdit, FaTrash, FaPlus, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const Brands = () => {
  const { user, token } = useAuth();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [brands, setBrands] = useState([]);
  const [filteredBrands, setFilteredBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ text: "", type: "" });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch brands
  const fetchBrands = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3000/api/brands", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBrands(res.data.brands);
      setFilteredBrands(res.data.brands);
    } catch (err) {
      showMessage(err.response?.data?.message || "Failed to fetch brands", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchBrands();
  }, [token]);

  // Custom alert
  const showMessage = (text, type = "success", duration = 3000) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), duration);
  };

  // Validation
  const validate = () => {
    const errs = {};

    if (!name.trim()) errs.name = "Name is required.";
    else if (!/^[A-Za-z\s]+$/.test(name.trim()))
      errs.name = "Name can only contain letters and spaces.";
    else if (name.trim().length < 2) errs.name = "Name must be at least 2 characters.";
    else if (name.trim().length > 50) errs.name = "Name cannot exceed 50 characters.";

    if (!description.trim()) errs.description = "Description is required.";
    else if (description.trim().length < 5) errs.description = "Description must be at least 5 characters.";
    else if (description.trim().length > 200) errs.description = "Description cannot exceed 200 characters.";

    const duplicate = brands.some(
      (b) => b.name.toLowerCase() === name.trim().toLowerCase() && b._id !== editId
    );
    if (duplicate) errs.name = "This brand name already exists.";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const resetForm = () => {
    setEditId(null);
    setName("");
    setDescription("");
    setErrors({});
  };

  // Add/update brand
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const payload = { name: name.trim(), description: description.trim() };
      let res;
      if (editId) {
        res = await axios.put(`http://localhost:3000/api/brands/${editId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        res = await axios.post("http://localhost:3000/api/brands", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      if (res.data.success) {
        showMessage(editId ? "Brand updated successfully!" : "Brand added successfully!");
        resetForm();
        fetchBrands();
      }
    } catch (err) {
      showMessage(err.response?.data?.message || "Something went wrong. Try again.", "error");
    }
  };

  // Edit/delete
  const handleEdit = (b) => {
    setEditId(b._id);
    setName(b.name);
    setDescription(b.description);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this brand?")) return;
    try {
      const res = await axios.delete(`http://localhost:3000/api/brands/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        showMessage("Brand deleted successfully!");
        fetchBrands();
      }
    } catch (err) {
      showMessage(err.response?.data?.message || "Failed to delete brand.", "error");
    }
  };

  // Search
  const handleSearch = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    const filtered = brands.filter(
      (b) =>
        b.name.toLowerCase().includes(term.toLowerCase()) ||
        b.description.toLowerCase().includes(term.toLowerCase())
    );
    setFilteredBrands(filtered);
    setCurrentPage(1);
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredBrands.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredBrands.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const goPrev = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const goNext = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-100 dark:bg-gray-900 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">Brand Management</h1>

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
          <input type="text" placeholder="Search brands..." value={searchTerm} onChange={handleSearch} className="border px-3 py-2 rounded w-full md:w-64 bg-white dark:bg-gray-800" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {user?.role === "admin" && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold mb-4 text-blue-600 dark:text-blue-400">
              {editId ? "Edit Brand" : "Add Brand"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <input
                  type="text"
                  placeholder="Brand Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full px-4 py-2 border rounded-lg ${
                    errors.name ? "border-red-500" : ""
                  }`}
                />
                {errors.name && <p className="text-red-500 mt-1 text-sm">{errors.name}</p>}
              </div>
              <div>
                <textarea
                  placeholder="Brand Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className={`w-full px-4 py-2 border rounded-lg ${
                    errors.description ? "border-red-500" : ""
                  }`}
                />
                {errors.description && <p className="text-red-500 mt-1 text-sm">{errors.description}</p>}
              </div>
              <div className="flex gap-3">
                <button type="submit" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all">
                  <FaPlus /> {editId ? "Update" : "Add"}
                </button>
                {editId && (
                  <button type="button" onClick={resetForm} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-all">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        <div className={user?.role === "admin" ? "lg:col-span-2" : "lg:col-span-3"}>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">All Brands</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-gray-100 dark:bg-gray-700">
                    <th className="p-3">#</th>
                    <th className="p-3">Brand Name</th>
                    <th className="p-3">Description</th>
                    {user?.role === "admin" && <th className="p-3">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {currentItems.length === 0 ? (
                    <tr>
                      <td colSpan={user?.role === "admin" ? 4 : 3} className="text-center py-6 text-gray-500 dark:text-gray-400">
                        No brands found
                      </td>
                    </tr>
                  ) : (
                    currentItems.map((b, idx) => (
                      <tr key={b._id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                        <td className="p-3">{indexOfFirstItem + idx + 1}</td>
                        <td className="p-3">{b.name}</td>
                        <td className="p-3">{b.description}</td>
                        {user?.role === "admin" && (
                          <td className="p-3 flex gap-2">
                            <button onClick={() => handleEdit(b)} className="flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm transition">
                              <FaEdit /> Edit
                            </button>
                            <button onClick={() => handleDelete(b._id)} className="flex items-center gap-1 px-3 py-1 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm transition">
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

            {totalPages > 1 && (
              <div className="flex justify-center mt-4 gap-2">
                <button onClick={goPrev} className="px-3 py-1 rounded-lg border bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600">
                  <FaChevronLeft />
                </button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => paginate(i + 1)}
                    className={`px-3 py-1 rounded-lg border ${
                      currentPage === i + 1
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-600"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button onClick={goNext} className="px-3 py-1 rounded-lg border bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600">
                  <FaChevronRight />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Brands;
