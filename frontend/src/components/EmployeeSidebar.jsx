import React from "react";
import { FaHome, FaBox, FaShoppingCart, FaSignOutAlt, FaTasks, FaCog } from "react-icons/fa";
import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

const EmployeeSidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Employee menu items (added Tasks and Departments)
  const menuItems = [
    { name: "Dashboard", path: "/employee-dashboard", icon: <FaHome />, isParent: true },
    { name: "Products", path: "/employee-dashboard/products", icon: <FaBox />, isParent: false },
    { name: "Tasks", path: "/employee-dashboard/tasks", icon: <FaTasks />, isParent: false },
    { name: "Transactions", path: "/employee-dashboard/transactions", icon: <FaShoppingCart />, isParent: false },
    { name: "Settings", path: "/employee-dashboard/settings", icon: <FaCog />, isParent: false },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="flex flex-col h-screen bg-gray-900 text-gray-100 w-16 md:w-64 fixed shadow-lg">
      {/* Logo */}
      <div className="h-16 flex items-center justify-center border-b border-gray-700">
        <span className="hidden md:block text-xl font-bold text-blue-500">Employee</span>
        <span className="md:hidden text-xl font-bold text-blue-500">E</span>
      </div>

      {/* Menu */}
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-2 px-2">
          {menuItems.map((item) => (
            <li key={item.name}>
              <NavLink
                to={item.path}
                end={item.isParent}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2 rounded-lg transition-colors duration-200 ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "hover:bg-blue-500 hover:text-white text-gray-200"
                  }`
                }
              >
                <span className="text-lg flex-shrink-0">{item.icon}</span>
                <span className="hidden md:block font-medium">{item.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout */}
      <div
        className="p-4 border-t border-gray-700 mt-auto cursor-pointer"
        onClick={handleLogout}
      >
        <div className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-red-600 hover:text-white text-gray-200 transition-colors duration-200">
          <span className="text-lg flex-shrink-0">
            <FaSignOutAlt />
          </span>
          <span className="hidden md:block font-medium">Logout</span>
        </div>
      </div>
    </aside>
  );
};

export default EmployeeSidebar;
