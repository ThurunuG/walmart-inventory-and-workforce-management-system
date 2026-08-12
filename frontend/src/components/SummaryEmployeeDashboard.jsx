import React, { useEffect, useState } from "react";
import axios from "axios";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import { useAuth } from "../context/AuthContext";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  ChartDataLabels
);

const EmployeeDashboard = () => {
  const { token, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    totalTasks: 0,
    pendingTasks: 0,
    inProgressTasks: 0,
    completedTasks: 0,
    totalTransactions: 0,
  });
  const [tasksChartData, setTasksChartData] = useState({});
  const [transactionsChartData, setTransactionsChartData] = useState({});
  const [tasksList, setTasksList] = useState([]);

  // Fetch summary data on mount
  useEffect(() => {
    if (!token) return;

    const fetchSummary = async () => {
      try {
        setLoading(true);
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const summaryRes = await axios.get(
          "http://localhost:3000/api/employeedashboard/summary",
          config
        );

        const data = summaryRes.data || {};

        // KPIs
        setSummary({
          totalTasks: data.totalTasks || 0,
          pendingTasks: data.pendingTasks || 0,
          inProgressTasks: data.inProgressTasks || 0,
          completedTasks: data.completedTasks || 0,
          totalTransactions: data.totalTransactions || 0,
        });

        // Tasks by Status Pie Chart
        const tasksData = data.tasksByStatus || {};
        setTasksChartData({
          labels: Object.keys(tasksData),
          datasets: [
            {
              label: "Tasks by Status",
              data: Object.values(tasksData),
              backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56"],
            },
          ],
        });

        // Transactions by Type Bar Chart
        const transactionsData = data.transactionsByType || {};
        setTransactionsChartData({
          labels: Object.keys(transactionsData),
          datasets: [
            {
              label: "Transactions by Type",
              data: Object.values(transactionsData),
              backgroundColor: Object.keys(transactionsData).map((_, idx) =>
                idx % 2 === 0 ? "#36A2EB" : "#FF6384"
              ),
            },
          ],
        });

        // Pending & In Progress tasks list
        setTasksList(data.tasks || []);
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

    fetchSummary();
  }, [token, logout]);

  if (!token) return <p>Please login to view the dashboard.</p>;
  if (loading) return <p>Loading dashboard...</p>;

  // Chart options
  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { top: 20, bottom: 10 } },
    plugins: {
      legend: { display: false },
      datalabels: {
        color: "#000",
        anchor: "end",
        align: "end",
        offset: -4,
        font: { weight: "bold", size: 12 },
        formatter: (value, context) => {
          const maxValue = Math.max(...context.chart.data.datasets[0].data);
          return value >= maxValue ? ` ${value}` : value;
        },
      },
    },
    scales: {
      x: {
        ticks: { color: "#000", autoSkip: false, maxRotation: 45, minRotation: 30 },
        grid: { color: "rgba(0,0,0,0.1)" },
        barPercentage: 0.7,
        categoryPercentage: 0.7,
      },
      y: {
        beginAtZero: true,
        ticks: { color: "#000", padding: 10 },
        grid: { color: "rgba(0,0,0,0.1)" },
        suggestedMax: Math.max(...Object.values(transactionsChartData.datasets?.[0]?.data || [0])) * 1.1,
      },
    },
  };

  // Pie chart options
  const pieOptions = {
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
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Employee Dashboard</h1>

      {/* KPIs */}
      <div className="flex gap-4 flex-wrap">
        <div className="flex-1 min-w-[200px] bg-white p-4 rounded shadow hover:shadow-lg cursor-pointer">
          <h3 className="font-semibold mb-2">Total Transactions Done</h3>
          <p className="text-xl font-bold">{summary.totalTransactions}</p>
        </div>
        <div className="flex-1 min-w-[200px] bg-white p-4 rounded shadow hover:shadow-lg cursor-pointer">
          <h3 className="font-semibold mb-2">Total Tasks Assigned</h3>
          <p className="text-xl font-bold">{summary.totalTasks}</p>
        </div>
        <div className="flex-1 min-w-[200px] bg-white p-4 rounded shadow hover:shadow-lg cursor-pointer">
          <h3 className="font-semibold mb-2">Pending Tasks</h3>
          <p className="text-xl font-bold">{summary.pendingTasks}</p>
        </div>
        <div className="flex-1 min-w-[200px] bg-white p-4 rounded shadow hover:shadow-lg cursor-pointer">
          <h3 className="font-semibold mb-2">In Progress Tasks</h3>
          <p className="text-xl font-bold">{summary.inProgressTasks}</p>
        </div>
        <div className="flex-1 min-w-[200px] bg-white p-4 rounded shadow hover:shadow-lg cursor-pointer">
          <h3 className="font-semibold mb-2">Completed Tasks</h3>
          <p className="text-xl font-bold">{summary.completedTasks}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="flex flex-col md:flex-row gap-4 mt-6">
        {/* Transactions Bar Chart */}
        <div className="flex-1 bg-white p-4 rounded shadow min-h-[350px] max-h-[450px] overflow-hidden">
          <h3 className="font-semibold mb-4">Transactions by Type</h3>
          <div className="relative h-[400px]">
            <Bar data={transactionsChartData} options={barOptions} plugins={[ChartDataLabels]} />
          </div>
        </div>

        {/* Tasks Pie Chart */}
        <div className="flex-1 bg-white p-4 rounded shadow min-h-[350px] max-h-[450px] overflow-hidden">
          <h3 className="font-semibold mb-4">Tasks by Status</h3>
          <div className="relative h-[380px]">
            <Pie data={tasksChartData} options={pieOptions} plugins={[ChartDataLabels]} />
          </div>
        </div>
      </div>

      {/* Pending & In Progress Tasks Table */}
      <div className="mt-6 bg-white p-6 rounded shadow overflow-x-auto">
        <h3 className="font-semibold mb-4">Pending & In Progress Tasks</h3>
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2">Task Name</th>
              <th className="p-2">Status</th>
              <th className="p-2">Job Role</th>
              <th className="p-2">Assigned Date</th>
            </tr>
          </thead>
          <tbody>
            {tasksList
              .filter(task => task.status === "Pending" || task.status === "In Progress")
              .map((task) => (
                <tr key={task._id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                  <td className="p-2">{task.title}</td>
                  <td className={`p-2 font-semibold ${task.status === "Pending" ? "text-red-600" : "text-blue-600"}`}>
                    {task.status}
                  </td>
                  <td className="p-2">{task.jobRole}</td>
                  <td className="p-2">{new Date(task.createdAt).toLocaleDateString()}</td>
                </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
