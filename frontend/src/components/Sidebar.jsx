import React from 'react';
import { 
  FaBox, FaHome, FaTable, FaTruck, FaUsers, 
  FaShoppingCart, FaCog, FaSignOutAlt, FaBuilding, FaTasks, 
  FaCertificate
} from 'react-icons/fa';
import { NavLink, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Define menu items with their respective paths and icons
  const menuItems = [
    { name: 'Dashboard', path: '/admin-dashboard', icon: <FaHome />, exact: true },
    { name: 'Users', path: '/admin-dashboard/users', icon: <FaUsers /> },
    { name: 'Brands', path: '/admin-dashboard/brands', icon: <FaCertificate /> },
    { name: 'Categories', path: '/admin-dashboard/categories', icon: <FaTable /> },
    { name: 'Suppliers', path: '/admin-dashboard/suppliers', icon: <FaTruck /> },
    { name: 'Products', path: '/admin-dashboard/products', icon: <FaBox /> },
    { name: 'Tasks', path: '/admin-dashboard/tasks', icon: <FaTasks /> },
    { name: 'Transactions', path: '/admin-dashboard/transactions', icon: <FaShoppingCart /> },
    { name: 'Settings', path: '/admin-dashboard/settings', icon: <FaCog /> },
  ];

  // Handle logout action
  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="flex flex-col h-screen bg-gray-900 text-gray-100 w-16 md:w-64 fixed shadow-lg">
      {/* Logo */}
      <div className="h-16 flex items-center justify-center border-b border-gray-700">
        <span className="hidden md:block text-xl font-bold text-blue-500">Admin</span>
        <span className="md:hidden text-xl font-bold text-blue-500">A</span>
      </div>

      {/* Menu */}
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-2 px-2">
          {menuItems.map((item) => (
            <li key={item.name}>
              <NavLink
                to={item.path}
                end={item.exact}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2 rounded-lg transition-colors duration-200 ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'hover:bg-blue-500 hover:text-white text-gray-200'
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
          <span className="text-lg flex-shrink-0"><FaSignOutAlt /></span>
          <span className="hidden md:block font-medium">Logout</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
