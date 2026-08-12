import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaEdit, FaTrash, FaPlus, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const Suppliers = () => {
  const { user, token } = useAuth();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [suppliers, setSuppliers] = useState([]);
  const [filteredSuppliers, setFilteredSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ text: "", type: "" });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch suppliers
  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3000/api/suppliers", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuppliers(res.data.suppliers);
      setFilteredSuppliers(res.data.suppliers);
    } catch (err) {
      showMessage(err.response?.data?.message || "Failed to fetch suppliers", "error");
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    if (token) fetchSuppliers();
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

    if (!phone.trim()) {
      errs.phone = "Phone is required.";
    } else if (!/^\+1-\d{3}-\d{3}-\d{4}$/.test(phone.trim())) {
      errs.phone = "Phone must be in US format: +1-XXX-XXX-XXXX";
    }

    if (!email.trim()) errs.email = "Email is required.";
    else if (!/^[\w.-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(email.trim()))
      errs.email = "Invalid email address.";
    else {
      const duplicateEmail = suppliers.some(
        (s) => s.email.toLowerCase() === email.trim().toLowerCase() && s._id !== editId
      );
      if (duplicateEmail) errs.email = "This email already exists.";
    }

    if (!address.trim()) errs.address = "Address is required.";
    else if (address.trim().length > 200) errs.address = "Address cannot exceed 200 characters.";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Reset form
  const resetForm = () => {
    setEditId(null);
    setName("");
    setPhone("");
    setEmail("");
    setAddress("");
    setErrors({});
  };

  // Add/update supplier
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const payload = { name: name.trim(), phone: phone.trim(), email: email.trim(), address: address.trim() };
      let res;
      if (editId) {
        res = await axios.put(`http://localhost:3000/api/suppliers/${editId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        res = await axios.post("http://localhost:3000/api/suppliers", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      if (res.data.success) {
        showMessage(editId ? "Supplier updated successfully!" : "Supplier added successfully!");
        resetForm();
        fetchSuppliers();
      }
    } catch (err) {
      showMessage(err.response?.data?.message || "Something went wrong. Try again.", "error");
    }
  };

  // Edit/delete
  const handleEdit = (s) => {
    setEditId(s._id);
    setName(s.name);
    setPhone(s.phone);
    setEmail(s.email);
    setAddress(s.address);
  };

  // Delete supplier
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this supplier?")) return;
    try {
      const res = await axios.delete(`http://localhost:3000/api/suppliers/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        showMessage("Supplier deleted successfully!");
        fetchSuppliers();
      }
    } catch (err) {
      showMessage(err.response?.data?.message || "Failed to delete supplier.", "error");
    }
  };

  // Search
  const handleSearch = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    const filtered = suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(term.toLowerCase()) ||
        s.phone.includes(term) ||
        s.email.toLowerCase().includes(term.toLowerCase()) ||
        s.address.toLowerCase().includes(term.toLowerCase())
    );
    setFilteredSuppliers(filtered);
    setCurrentPage(1);
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredSuppliers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredSuppliers.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const goPrev = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const goNext = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));

  if (loading) return <div className="flex justify-center items-center h-64">Loading...</div>;

  return (
    <div className="p-6 bg-gray-100 dark:bg-gray-900 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">Supplier Management</h1>

      {message.text && <Alert message={message} />}

      {/* Search */}
      <div className="mb-4 flex justify-end">
          <input type="text" placeholder="Search suppliers..." value={searchTerm} onChange={handleSearch} className="border px-3 py-2 rounded w-full md:w-64 bg-white dark:bg-gray-800" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {user?.role === "admin" && <SupplierForm {...{ name, phone, email, address, setName, setPhone, setEmail, setAddress, handleSubmit, errors, editId, resetForm }} />}

        <SupplierTable
          suppliers={currentItems}
          indexOfFirstItem={indexOfFirstItem}
          user={user}
          handleEdit={handleEdit}
          handleDelete={handleDelete}
          totalPages={totalPages}
          currentPage={currentPage}
          goPrev={goPrev}
          goNext={goNext}
          paginate={paginate}
        />
      </div>
    </div>
  );
};

// Supplier form component
const SupplierForm = ({ name, phone, email, address, setName, setPhone, setEmail, setAddress, handleSubmit, errors, editId, resetForm }) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
    <h2 className="text-xl font-semibold mb-4 text-blue-600 dark:text-blue-400">{editId ? "Edit Supplier" : "Add Supplier"}</h2>
    <form onSubmit={handleSubmit} className="space-y-4">
      <InputField label="Name" value={name} onChange={setName} error={errors.name}/>
      <InputField label="Phone" value={phone} onChange={setPhone} error={errors.phone} />
      <InputField label="Email" value={email} onChange={setEmail} error={errors.email} />
      <TextAreaField label="Address" value={address} onChange={setAddress} error={errors.address} />
      <div className="flex gap-3">
        <button type="submit" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all">{editId ? "Update" : "Add"}</button>
        {editId && <button type="button" onClick={resetForm} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-all">Cancel</button>}
      </div>
    </form>
  </div>
);

// Input & Textarea components
const InputField = ({ label, value, onChange, error }) => (
  <div>
    <input
      type="text"
      placeholder={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full px-4 py-2 border rounded-lg ${error ? "border-red-500" : ""}`}
    />
    {error && <p className="text-red-500 mt-1 text-sm">{error}</p>}
  </div>
);
const TextAreaField = ({ label, value, onChange, error }) => (
  <div>
    <textarea
      placeholder={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={4}
      className={`w-full px-4 py-2 border rounded-lg ${error ? "border-red-500" : ""}`}
    />
    {error && <p className="text-red-500 mt-1 text-sm">{error}</p>}
  </div>
);

// Alert component
const Alert = ({ message }) => (
  <div className={`mb-4 px-4 py-3 rounded-lg font-medium text-sm ${message.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
    {message.text}
  </div>
);

// Supplier table component
const SupplierTable = ({ suppliers, indexOfFirstItem, user, handleEdit, handleDelete, totalPages, currentPage, goPrev, goNext, paginate }) => (
  <div className={user?.role === "admin" ? "lg:col-span-2" : "lg:col-span-3"}>
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      <h2 className="text-xl font-semibold mb-4">All Suppliers</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-gray-100 dark:bg-gray-700">
              <th className="p-3">#</th>
              <th className="p-3">Name</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Email</th>
              <th className="p-3">Address</th>
              {user?.role === "admin" && <th className="p-3">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {suppliers.length === 0 ? (
              <tr><td colSpan={user?.role === "admin" ? 6 : 5} className="text-center py-6 text-gray-500">No suppliers found</td></tr>
            ) : (
              suppliers.map((s, idx) => (
                <tr key={s._id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                  <td className="p-3">{indexOfFirstItem + idx + 1}</td>
                  <td className="p-3">{s.name}</td>
                  <td className="p-3">{s.phone}</td>
                  <td className="p-3">{s.email}</td>
                  <td className="p-3">{s.address}</td>
                  {user?.role === "admin" && (
                    <td className="p-3 flex gap-2">
                      <button onClick={() => handleEdit(s)} className="flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm transition">Edit</button>
                      <button onClick={() => handleDelete(s._id)} className="flex items-center gap-1 px-3 py-1 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm transition">Delete</button>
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
);

export default Suppliers;
