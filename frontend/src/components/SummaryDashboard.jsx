import React, { useEffect, useState } from "react";
import axios from "axios";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import { useAuth } from "../context/AuthContext";

// Register Chart.js components and plugin
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  ChartDataLabels
);

const SummaryDashboard = () => {
  const { token, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tasksChartData, setTasksChartData] = useState([]);

  useEffect(() => {
    if (!token) return;

    // Fetch summary, products, and categories
    const fetchData = async () => {
      try {
        setLoading(true);
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const [summaryRes, productsRes, categoriesRes] = await Promise.all([
          axios.get("http://localhost:3000/api/dashboard/summary", config),
          axios.get("http://localhost:3000/api/products", config),
          axios.get("http://localhost:3000/api/categories", config),
        ]);

        setSummary(summaryRes.data);
        setProducts(productsRes.data?.products || []);
        setCategories(categoriesRes.data?.categories || []);

        const tasksData = summaryRes.data.charts.tasksByStatus;
        setTasksChartData({
          labels: Object.keys(tasksData),
          datasets: [
            {
              label: "Tasks by Status",
              data: Object.values(tasksData),
              backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0"],
            },
          ],
        });
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        if (err.response?.status === 401) {
          alert("Session expired. Please login again.");
          logout();
          window.location.href = "/login";
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, logout]);

  if (!token) return <p>Please login to view the dashboard.</p>;
  if (loading || !summary) return <p>Loading dashboard...</p>;

  const getStockStatus = (quantity) => {
    if (quantity <= 10) return { label: "Low", color: "bg-red-600" };
    if (quantity <= 20) return { label: "Moderate", color: "bg-blue-600" };
    return { label: "Sufficient", color: "bg-green-600" };
  };

  const lowStockProducts = products.filter((p) => p.quantity <= 10);

  // Inventory by Category
  const inventoryChartData = {
    labels: summary.charts.inventoryByCategory.map((c) => c.category),
    datasets: [
      {
        label: "Inventory by Category",
        data: summary.charts.inventoryByCategory.map((c) => c.totalQuantity),
        backgroundColor: "#36A2EB", 
      },
    ],
  };

  // Bar chart options
  const inventoryChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "top", labels: { color: "#000" } },
      datalabels: {
        color: "#000",
        font: { weight: "bold", size: 12 },
        anchor: "end",
        align: "end",
        formatter: (value) => value,
      },
    },
    scales: {
      x: { ticks: { color: "#000" }, grid: { color: "rgba(0,0,0,0.1)" } },
      y: { beginAtZero: true, ticks: { color: "#000" }, grid: { color: "rgba(0,0,0,0.1)" } },
    },
  };

  // Pie chart with percentages
  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "top" },
      datalabels: {
        color: "#fff",
        font: { weight: "bold", size: 12 },
        formatter: (value, context) => {
          const dataset = context.chart.data.datasets[0].data;
          const total = dataset.reduce((sum, val) => sum + val, 0);
          const percentage = ((value / total) * 100).toFixed(1);
          return `${percentage}%`;
        },
      },
    },
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Summary Dashboard</h1>

      {/* Stats Cards */}
      <div className="flex gap-4 flex-wrap">
        <div className="flex-1 min-w-[200px] bg-white p-4 rounded shadow hover:shadow-lg cursor-pointer">
          <h3 className="font-semibold mb-2">Total Products</h3>
          <p className="text-xl font-bold">{summary.kpis.totalProducts}</p>
        </div>
        <div className="flex-1 min-w-[200px] bg-white p-4 rounded shadow hover:shadow-lg cursor-pointer">
          <h3 className="font-semibold mb-2">Low Stock Products</h3>
          <p className="text-xl font-bold">{summary.kpis.lowStock}</p>
        </div>
        <div className="flex-1 min-w-[200px] bg-white p-4 rounded shadow hover:shadow-lg cursor-pointer">
          <h3 className="font-semibold mb-2">Total Transactions</h3>
          <p className="text-xl font-bold">{summary.kpis.totalTransactions}</p>
        </div>
        <div className="flex-1 min-w-[200px] bg-white p-4 rounded shadow hover:shadow-lg cursor-pointer">
          <h3 className="font-semibold mb-2">Active Employees</h3>
          <p className="text-xl font-bold">{summary.kpis.activeEmployees}</p>
        </div>
        <div className="flex-1 min-w-[200px] bg-white p-4 rounded shadow hover:shadow-lg cursor-pointer">
          <h3 className="font-semibold mb-2">Pending Tasks</h3>
          <p className="text-xl font-bold">{summary.kpis.pendingTasks}</p>
        </div>
      </div>

    {/* Charts */}
    <div className="flex flex-col md:flex-row gap-4 mt-6">
      {/* Inventory Bar Chart */}
      <div className="flex-1 bg-white p-4 rounded shadow min-h-[350px] max-h-[450px] overflow-hidden">
        <h3 className="font-semibold mb-4">Inventory by Category</h3>
        <div className="relative h-[400px]">
          <Bar
            data={inventoryChartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              layout: { padding: 10 },
              plugins: {
                legend: { display: false },
                datalabels: {
                  color: "#000",
                  font: (context) => {
                    const len = context.chart.data.labels.length;
                    return { weight: "bold", size: len > 8 ? 10 : 12 };
                  },
                  anchor: "end",
                  align: "end",
                  formatter: (value) => value,
                },
              },
              scales: {
                x: {
                  ticks: {
                    color: "#000",
                    autoSkip: false,
                    maxRotation: 45,
                    minRotation: 30,
                  },
                  grid: { color: "rgba(0,0,0,0.1)" },
                  barPercentage: 1.0,
                  categoryPercentage: 0.7,
                },
                y: {
                  beginAtZero: true,
                  ticks: { color: "#000" },
                  grid: { color: "rgba(0,0,0,0.1)" },
                },
              },
            }}
            plugins={[ChartDataLabels]}
          />
        </div>
      </div>

      {/* Tasks Pie Chart */}
      <div className="flex-1 bg-white p-4 rounded shadow min-h-[350px] max-h-[450px] overflow-hidden">
        <h3 className="font-semibold mb-4">Tasks by Status</h3>
        <div className="relative h-[380px]">
          <Pie
            data={tasksChartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { position: "top" },
                datalabels: {
                  color: "#000",
                  font: { weight: "bold", size: 12 },
                  formatter: (value, context) => {
                    const dataset = context.chart.data.datasets[0].data;
                    const total = dataset.reduce((sum, val) => sum + val, 0);
                    const percentage = ((value / total) * 100).toFixed(1);
                    return `${percentage}%`;
                  },
                },
              },
            }}
            plugins={[ChartDataLabels]}
          />
        </div>
      </div>
    </div>

    {/* Low Stock Table */}
    <div className="mt-6 bg-white p-6 rounded shadow overflow-x-auto">
      <h3 className="font-semibold mb-4">Low Stock Products Table</h3>
      <table className="w-full text-left border-collapse min-w-[800px]">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2">Name</th>
            <th className="p-2">Quantity</th>
            <th className="p-2">Category</th>
            <th className="p-2">Brand</th>
            <th className="p-2">Price</th>
            <th className="p-2">Currency</th>
            <th className="p-2">Supplier</th>
            <th className="p-2">Date Added</th>
          </tr>
        </thead>
        <tbody>
          {lowStockProducts.map((p) => (
            <tr key={p._id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
              <td className="p-2">{p.name}</td>
              <td className="p-2">
                <span
                  className={`px-2 py-1 text-white rounded ${getStockStatus(p.quantity).color}`}
                >
                  {p.quantity} - {getStockStatus(p.quantity).label}
                </span>
              </td>
              <td className="p-2">
                {categories.find((c) => c._id === p.categoryId?._id || p.categoryId === c._id)?.name || "N/A"}
              </td>
              <td className="p-2">{p.brandId?.name || "N/A"}</td>
              <td className="p-2">{p.price.toFixed(2)}</td>
              <td className="p-2">{p.currency || "USD"}</td>
              <td className="p-2">{p.supplierId?.name || "N/A"}</td>
              <td className="p-2">{new Date(p.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
  );
};

export default SummaryDashboard;
