import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaEdit, FaTrash, FaPlus, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const Transactions = () => {
  const { user, token } = useAuth();

  const [formData, setFormData] = useState({
    storeId: "", 
    employeeId: user?._id || "",
    products: [],
    transactionType: "",
    transactionDate: "",
    totalAmount: 0,
    currency: "USD",
    status: "Pending",
  });

  const [transactions, setTransactions] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [products, setProducts] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ text: "", type: "" });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch transactions, employees, products, stores
  const fetchData = async () => {
    setLoading(true);
    try {
      const [txRes, userRes, prodRes, storeRes] = await Promise.all([
        axios.get("http://localhost:3000/api/transactions", { headers: { Authorization: `Bearer ${token}` } }),
        axios.get("http://localhost:3000/api/users", { headers: { Authorization: `Bearer ${token}` } }),
        axios.get("http://localhost:3000/api/products", { headers: { Authorization: `Bearer ${token}` } }),
        axios.get("http://localhost:3000/api/stores", { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      // Sort transactions numerically by txn number
      const sortedTransactions = txRes.data.transactions.slice().sort((a, b) => {
        const getNum = (t) => {
          if (t.transactionId) {
            const match = t.transactionId.match(/\d+/);
            return match ? parseInt(match[0], 10) : 0;
          } else if (t._id) {
            return parseInt(t._id.slice(-6), 16);
          }
          return 0;
        };
        return getNum(a) - getNum(b);
      });

      setTransactions(sortedTransactions);
      setEmployees(userRes.data.users);
      setProducts(prodRes.data.products);
      setStores(storeRes.data.stores || []);

      // Set default storeId if not set
      if (!formData.storeId && storeRes.data.stores?.length > 0) {
        setFormData(prev => ({ ...prev, storeId: storeRes.data.stores[0]._id }));
      }
    } catch (err) {
      showMessage(err.response?.data?.message || "Failed to fetch data", "error");
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch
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
    if (!formData.employeeId) errs.employeeId = "Employee is required.";
    if (!formData.products.length) errs.products = "At least one product required.";
    if (!formData.transactionType) errs.transactionType = "Transaction type is required.";
    if (!formData.transactionDate) errs.transactionDate = "Date is required.";
    if (!formData.storeId) errs.storeId = "Store is required.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Auto-calculate total
  useEffect(() => {
    const total = formData.products.reduce((sum, p) => {
      const prodId = p.product?._id || p.product?.$oid || p.product;
      const prod = products.find(pr => pr._id === prodId);
      return sum + (prod?.price || 0) * (p.quantity || 0);
    }, 0);
    setFormData(prev => ({ ...prev, totalAmount: total }));
  }, [formData.products, products]);

  // Reset form
  const resetForm = () => {
    setEditId(null);
    setFormData(prev => ({
      ...prev,
      employeeId: user._id,
      products: [],
      transactionType: "",
      transactionDate: "",
      totalAmount: 0,
      status: "Pending",
    }));
    setErrors({});
  };

  // Handle product quantity changes
  const handleProductChange = (productId, quantity) => {
    setFormData(prev => {
      const existing = prev.products.find(p => (p.product?._id || p.product?.$oid || p.product) === productId);
      let newProducts;
      if (existing) {
        newProducts = prev.products.map(p =>
          (p.product?._id || p.product?.$oid || p.product) === productId ? { ...p, quantity } : p
        );
      } else {
        newProducts = [...prev.products, { product: productId, quantity }];
      }
      return { ...prev, products: newProducts.filter(p => p.quantity > 0) };
    });
  };

  // Submit (Add/Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      let res;
      if (editId) {
        const url =
          user.role === "admin"
            ? `http://localhost:3000/api/transactions/admin/${editId}`
            : `http://localhost:3000/api/transactions/employee/${editId}`;
        res = await axios.put(url, formData, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        const url =
          user.role === "admin"
            ? "http://localhost:3000/api/transactions/admin"
            : "http://localhost:3000/api/transactions/employee";
        res = await axios.post(url, formData, { headers: { Authorization: `Bearer ${token}` } });
      }
      if (res.data.success) {
        showMessage(editId ? "Transaction updated!" : "Transaction added!");
        resetForm();
        fetchData();
      }
    } catch (err) {
      showMessage(err.response?.data?.message || "Error saving transaction", "error");
    }
  };

  // Edit Transaction
  const handleEdit = (t) => {
    setEditId(t._id);
    const mappedProducts = t.products.map(p => {
      const prodId = p.product?._id || p.product?.$oid || p.product || p.productId?.$oid || p.productId;
      return { product: prodId, quantity: p.quantity || 0 };
    });
    setFormData({
      storeId: t.storeId?._id || t.storeId || stores[0]?._id,
      employeeId: t.employeeId?._id || t.employeeId || "",
      products: mappedProducts,
      transactionType: t.transactionType,
      transactionDate: t.transactionDate?.split("T")[0],
      totalAmount: mappedProducts.reduce((sum, p) => {
        const prod = products.find(pr => pr._id === p.product);
        return sum + (prod?.price || 0) * p.quantity;
      }, 0),
      currency: "USD",
      status: t.status,
    });
  };

  // Delete Transaction
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure to delete this transaction?")) return;
    try {
      if (user.role !== "admin") return showMessage("Only admins can delete", "error");
      const res = await axios.delete(`http://localhost:3000/api/transactions/admin/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.data.success) {
        showMessage("Transaction deleted!");
        fetchData();
      }
    } catch (err) {
      showMessage(err.response?.data?.message || "Delete failed", "error");
    }
  };

  // Filter employees dynamically based on transaction type
  const getEligibleEmployees = () => {
    let eligibleRoles = [];

    if (formData.transactionType === "Stock In" || formData.transactionType === "Stock Out") {
      eligibleRoles = ["Inventory Manager", "Stock Clerk", "Warehouse Associate", "Procurement Officer"];
    } else if (formData.transactionType === "Sale") {
      eligibleRoles = ["Inventory Manager", "Stock Clerk"];
    }

    return employees.filter(e => eligibleRoles.includes(e.jobRole));
  };

  // Search & Pagination
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const filtered = transactions.filter((t) => {
  const employeeName = t.employeeId?.name?.toLowerCase() || t.employeeId?.toLowerCase() || "";
  const transactionType = t.transactionType?.toLowerCase() || "";
  const status = t.status?.toLowerCase() || "";
  return (
    employeeName.includes(searchTerm.toLowerCase()) ||
    transactionType.includes(searchTerm.toLowerCase()) ||
    status.includes(searchTerm.toLowerCase())
  );
  });

  const indexOfLast = currentPage * itemsPerPage;
  const currentItems = filtered.slice(indexOfLast - itemsPerPage, indexOfLast);
  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-blue-500"></div></div>;

  return (
    <div className="p-6 bg-gray-100 dark:bg-gray-900 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">Transaction Management</h1>

      {message.text && <div className={`mb-4 px-4 py-3 rounded-lg font-medium text-sm transition-all ${message.type === "success" ? "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100" : "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100"}`}>{message.text}</div>}

      {(user?.role === "admin" || user?.role === "employee") && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-blue-600 dark:text-blue-400">{editId ? "Edit Transaction" : "Add Transaction"}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Store */}
            <select value={formData.storeId} onChange={(e) => setFormData({ ...formData, storeId: e.target.value })} className="border px-3 py-2 rounded w-full">
              {stores.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>

              {/* Transaction Type */}
              <div>
                <select value={formData.transactionType} onChange={(e) => setFormData({ ...formData, transactionType: e.target.value })} 
                  className={`w-full px-4 py-2 border rounded-lg ${
                  errors.transactionType && "border-red-500"
                }`}
                  disabled={user.role === "employee" && editId}>
                <option value="">Select Type</option>
                <option value="Sale">Sale</option>
                <option value="Stock In">Stock In</option>
                <option value="Stock Out">Stock Out</option>
                <option value="Return">Return</option>
                </select>
                {errors.transactionType && <p className="text-red-500 text-sm">{errors.transactionType}</p>}
              </div>
              {/* Employee */}
              <div>
                <select
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg ${
                    errors.employeeId && "border-red-500"
                }`}
                >
                <option value="">Select Employee</option>
                {getEligibleEmployees().map(e => (
                  <option key={e._id} value={e._id}>
                    {e.name} ({e.jobRole})
                  </option>
                ))}
                </select>
                {errors.employeeId && <p className="text-red-500 text-sm">{errors.employeeId}</p>}
              </div>
              {/* Date */}
              <div>
                <input type="date" value={formData.transactionDate} onChange={(e) => setFormData({ ...formData, transactionDate: e.target.value })}
                className={`w-full px-4 py-2 border rounded-lg ${
                  errors.transactionDate && "border-red-500"
                }`} disabled={user.role === "employee" && editId} />
                {errors.transactionDate && <p className="text-red-500 text-sm">{errors.transactionDate}</p>}
              </div>
              {/* Currency */}
              <input type="text" value="USD" disabled
                className="border px-3 py-2 rounded w-full bg-gray-100" />
              {/* Status */}
              <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="border px-3 py-2 rounded w-full">
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              {/* Products */}
              <div className="col-span-2">
                <h3 className="font-medium mb-2">Products</h3>
                <div className="flex gap-4 overflow-x-auto py-2">
                  {products.map((p) => {
                    const selected = formData.products.find(x => (x.product?._id || x.product?.$oid || x.product) === p._id);
                    const quantity = selected?.quantity || 0;

                    return (
                      <div
                        key={p._id}
                        className="flex flex-col items-center justify-between border p-3 rounded-lg min-w-[160px] text-center shadow hover:shadow-lg transition"
                      >
                        <span className="font-semibold mb-1">{p.name}</span>
                        <span className="text-xs text-gray-500 mb-2">{p.categoryId?.name || "No Category"}</span>
                        <span className="text-sm font-medium mb-3">{Number(p.price).toFixed(2)} {formData.currency}</span>

                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleProductChange(p._id, quantity - 1)}
                            disabled={quantity <= 0}
                            className="px-2 py-1 bg-red-500 text-white rounded disabled:bg-gray-300"
                          >-</button>
                          <span className="px-3">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => handleProductChange(p._id, quantity + 1)}
                            className="px-2 py-1 bg-green-500 text-white rounded"
                          >+</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              {/* Total */}
              <div className="col-span-2 font-medium">
                Total: {formData.totalAmount.toFixed(2)} {formData.currency}
              </div>
              {/* Buttons */}
              <div className="flex gap-3 col-span-2">
                <button type="submit" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all"><FaPlus /> {editId ? "Update" : "Add"}</button>
                {editId && <button type="button" onClick={resetForm} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-all">Cancel</button>}
              </div>
            </form>
          </div>
      )}

      {/* Transactions Table */}
      <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 border border-gray-200 dark:border-gray-700">
        <div className="mb-4 flex justify-end">
          <input type="text" placeholder="Search transactions..." value={searchTerm} onChange={handleSearch} className="border px-3 py-2 rounded w-full md:w-64" />
        </div>

        <table className="w-full text-left text-sm">
          <thead className="bg-gray-100 dark:bg-gray-700">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">Store</th>
              <th className="p-3">Employee</th>
              <th className="p-3">Products</th>
              <th className="p-3">Type</th>
              <th className="p-3">Date</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Currency</th>
              <th className="p-3">Status</th>
              {user?.role === "admin" && <th className="p-3">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {currentItems.length === 0 ? (
              <tr><td colSpan={user?.role === "admin" ? 10 : 9} className="text-center py-6">No transactions found</td></tr>
            ) : currentItems.map((t, idx) => (
              <tr key={t._id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                <td className="p-3">{idx + 1 + (currentPage - 1) * itemsPerPage}</td>
                <td className="p-3">{t.storeId?.name || "Unknown"}</td>
                <td className="p-3">{t.employeeId?.name || t.employeeId || "Unknown"}</td>
                <td className="p-3">{t.products.map(p => {
                  const prodId = p.product?._id || p.product?.$oid || p.product || p.productId?.$oid || p.productId;
                  const prod = products.find(pr => pr._id === prodId);
                  return `${prod?.name || "Unknown"} (x${p.quantity || 0})`;
                }).join(", ")}</td>
                <td className="p-3">{t.transactionType || "N/A"}</td>
                <td className="p-3">{t.transactionDate ? new Date(t.transactionDate).toLocaleDateString() : "N/A"}</td>
                <td className="p-3">{Number(t.totalAmount || 0).toFixed(2)}</td>
                <td className="p-3">USD</td>
                <td className="p-3">{t.status || "Pending"}</td>
                <td className="p-3 flex gap-2">
                  {user?.role === "admin" && <>
                    <button onClick={() => handleEdit(t)} className="flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm transition"><FaEdit /> Edit</button>
                    <button onClick={() => handleDelete(t._id)} className="flex items-center gap-1 px-3 py-1 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm transition"><FaTrash /> Delete</button>
                  </>}
                  {user?.role === "employee" && <button onClick={() => handleEdit(t)} className="flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm transition"><FaEdit /> Edit</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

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

export default Transactions;
