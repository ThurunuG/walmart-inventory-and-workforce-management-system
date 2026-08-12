import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaEdit, FaTrash, FaPlus, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const Products = () => {
  const { user, token } = useAuth();

  // State variables
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    categoryId: "",
    brandId: "",
    supplierId: "",
    quantity: 0,
    price: 0,
    currency: "USD",
    image: null,
  });

  // Data lists
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ text: "", type: "" });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch all data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [productsRes, categoriesRes, brandsRes, suppliersRes] = await Promise.all([
        axios.get("http://localhost:3000/api/products", { headers: { Authorization: `Bearer ${token}` } }),
        axios.get("http://localhost:3000/api/categories", { headers: { Authorization: `Bearer ${token}` } }),
        axios.get("http://localhost:3000/api/brands", { headers: { Authorization: `Bearer ${token}` } }),
        axios.get("http://localhost:3000/api/suppliers", { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      setProducts(productsRes.data.products);
      setFilteredProducts(productsRes.data.products);
      setCategories(categoriesRes.data.categories);
      setBrands(brandsRes.data.brands);
      setSuppliers(suppliersRes.data.suppliers);
    } catch (err) {
      showMessage(err.response?.data?.message || "Failed to fetch data", "error");
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    if (token) fetchData();
  }, [token]);

  const showMessage = (text, type = "success", duration = 3000) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), duration);
  };
  
  // Validation
  const validate = () => {
    const errs = {};

    if (!formData.name.trim()) errs.name = "Name is required.";
    if (!formData.description.trim()) errs.description = "Description is required.";
    if (!formData.categoryId) errs.categoryId = "Category is required.";
    if (!formData.brandId) errs.brandId = "Brand is required.";
    if (!formData.supplierId) errs.supplierId = "Supplier is required.";
    
    if (formData.quantity <= 0) errs.quantity = "Quantity must be greater than 0."; 
    if (!formData.price || formData.price <= 0) errs.price = "Price must be positive.";
    if (!editId && !formData.image) errs.image = "Product image is required.";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Reset form
  const resetForm = () => {
    setEditId(null);
    setFormData({
      name: "",
      description: "",
      categoryId: "",
      brandId: "",
      supplierId: "",
      quantity: 0,
      price: 0,
      currency: "USD",
      image: null,
    });
    setErrors({});
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        if (formData[key] !== null) data.append(key, formData[key]);
      });

      let res;
      if (editId) {
        res = await axios.put(`http://localhost:3000/api/products/${editId}`, data, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
        });
      } else {
        res = await axios.post("http://localhost:3000/api/products", data, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
        });
      }

      if (res.data.success) {
        showMessage(editId ? "Product updated successfully!" : "Product added successfully!");
        resetForm();
        fetchData();
      }
    } catch (err) {
      showMessage(err.response?.data?.message || "Something went wrong.", "error");
    }
  };

  // Handle edit
  const handleEdit = (p) => {
    setEditId(p._id);
    setFormData({
      name: p.name,
      description: p.description,
      categoryId: p.categoryId?._id || "",
      brandId: p.brandId?._id || "",
      supplierId: p.supplierId?._id || "",
      quantity: p.quantity,
      price: p.price,
      currency: p.currency,
      image: null,
    });
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await axios.delete(`http://localhost:3000/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        showMessage("Product deleted successfully!");
        fetchData();
      }
    } catch (err) {
      showMessage(err.response?.data?.message || "Failed to delete product.", "error");
    }
  };

  // Handle search
  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);

    const filtered = products.filter((p) => {
      const stockLabel = getStockStatus(p.quantity).label.toLowerCase();

      return (
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        (p.categoryId?.name?.toLowerCase() || "").includes(term) ||
        (p.brandId?.name?.toLowerCase() || "").includes(term) ||
        (p.supplierId?.name?.toLowerCase() || "").includes(term) ||
        stockLabel.includes(term) 
      );
    });

    setFilteredProducts(filtered);
    setCurrentPage(1);
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  // Function to determine stock status and badge color
  const getStockStatus = (quantity) => {
    if (quantity <= 10) return { label: "Low", color: "bg-red-600" };
    if (quantity <= 20) return { label: "Moderate", color: "bg-blue-600" };
    return { label: "Sufficient", color: "bg-green-600" };
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-100 dark:bg-gray-900 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">Product Management</h1>

      {/* Top Low Stock Alert */}
      {products.filter(p => p.quantity <= 10).length > 0 && (
        <div className="mb-4 bg-red-100 text-red-800 px-4 py-2 rounded">
          {products.filter(p => p.quantity <= 10).length} product(s) low in stock!
        </div>
      )}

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

      {/* Add/Edit Form - Only for Admins */}
      {user?.role === "admin" && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-blue-600 dark:text-blue-400">
            {editId ? "Edit Product" : "Add Product"}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col">
              <input
                type="text"
                placeholder="Product Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${
                  errors.name && "border-red-500"
                }`}
              />
              {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}
            </div>
            <div className="flex flex-col">
              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${
                  errors.description && "border-red-500"
                }`}
              />
              {errors.description && <p className="text-red-500 text-sm">{errors.description}</p>}
            </div>
            <div className="flex flex-col">
              <select
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className={`border px-3 py-2 rounded w-full ${
                  errors.categoryId && "border-red-500"
                }`}
              >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
              </select>
              {errors.categoryId && <p className="text-red-500 text-sm">{errors.categoryId}</p>}
            </div>
            <div className="flex flex-col">
              <select
                value={formData.brandId}
                onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                className={`border px-3 py-2 rounded w-full ${
                  errors.brandId && "border-red-500"
                }`}
              >
              <option value="">Select Brand</option>
              {brands.map((b) => (
                <option key={b._id} value={b._id}>{b.name}</option>
              ))}
              </select>
              {errors.brandId && <p className="text-red-500 text-sm">{errors.brandId}</p>}
            </div>
            <div className="flex flex-col">
              <select
                value={formData.supplierId}
                onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                className={`border px-3 py-2 rounded w-full ${
                  errors.supplierId && "border-red-500"
                }`}
              >
              <option value="">Select Supplier</option>
              {suppliers.map((s) => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
              </select>
              {errors.supplierId && <p className="text-red-500 text-sm">{errors.supplierId}</p>}
            </div>
            <div className="flex flex-col">
              <input
                type="number"
                placeholder="Quantity"
                value={formData.quantity}
                min={0}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className={`border px-3 py-2 rounded w-full ${
                  errors.quantity && "border-red-500"
                }`}
              />
              {errors.quantity && <p className="text-red-500 text-sm">{errors.quantity}</p>}
            </div>
            <div className="flex flex-col">
              <input
                type="number"
                placeholder="Price"
                step="0.01" 
                value={formData.price}
                min={0}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className={`border px-3 py-2 rounded w-full ${
                  errors.price && "border-red-500"
                }`}
              />
              {errors.price && <p className="text-red-500 text-sm">{errors.price}</p>}
            </div>

            {/* Currency */}
            <input type="text" value="USD" disabled className="border px-3 py-2 rounded w-full bg-gray-100" />
            <div className="flex flex-col">
              <input
                type="file"
                onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })}
                className={`border px-3 py-2 rounded w-full ${
                  errors.image && "border-red-500"
                }`}
              />
              {errors.image && <p className="text-red-500 text-sm">{errors.image}</p>}
            </div>
            <div className="flex gap-3 col-span-2">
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

      {/* Products Table */}
      <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 border border-gray-200 dark:border-gray-700">
        <div className="mb-4 flex justify-end">
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={handleSearch}
            className="border px-3 py-2 rounded w-full md:w-64"
          />
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100 dark:bg-gray-700">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">Name</th>
              <th className="p-3">Description</th>
              <th className="p-3">Category</th>
              <th className="p-3">Brand</th>
              <th className="p-3">Quantity</th>
              <th className="p-3">Price</th>
              <th className="p-3">Currency</th>
              <th className="p-3">Supplier</th>
              <th className="p-3">Image</th>
              {user?.role === "admin" && <th className="p-3">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {currentItems.length === 0 ? (
              <tr>
                <td colSpan={user?.role === "admin" ? 11 : 10} className="text-center py-6">
                  No products found
                </td>
              </tr>
            ) : (
              currentItems.map((p, idx) => (
                <tr key={p._id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                  <td className="p-3">{indexOfFirstItem + idx + 1}</td>
                  <td className="p-3">{p.name}</td>
                  <td className="p-3">{p.description}</td>
                  <td className="p-3">{p.categoryId?.name || p.categoryId}</td>
                  <td className="p-3">{p.brandId?.name || p.brandId}</td>
                  <td className="p-3 whitespace-nowrap">
                    <div className="flex justify-center">
                      <span
                        className={`inline-block px-2 py-2 text-xs rounded-full text-white text-center min-w-[60px] ${getStockStatus(p.quantity).color}`}
                      >
                        {p.quantity} - {getStockStatus(p.quantity).label}
                      </span>
                    </div>
                  </td>
                  <td className="p-3">{Number(p.price).toFixed(2)}</td>
                  <td className="p-3">{p.currency}</td>
                  <td className="p-3">{p.supplierId?.name || p.supplierId}</td>
                  <td className="p-3">{p.imageUrl && <img src={p.imageUrl} alt={p.name} className="w-16 h-16 object-cover rounded" />}</td>
                  {user?.role === "admin" && (
                    <td className="p-3 flex gap-2">
                      <button onClick={() => handleEdit(p)} className="flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm transition"><FaEdit /> Edit</button>
                      <button onClick={() => handleDelete(p._id)} className="flex items-center gap-1 px-3 py-1 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm transition"><FaTrash /> Delete</button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-4 gap-2">
            <button onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))} className="px-3 py-1 rounded-lg border bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600">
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
            <button onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))} className="px-3 py-1 rounded-lg border bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600">
              <FaChevronRight />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
