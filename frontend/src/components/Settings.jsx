import React, { useState, useEffect } from "react";
import { FaSave, FaUserCircle, FaBell, FaMoon, FaSun, FaGlobe, FaClock, FaPalette } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const Settings = () => {
  const { user } = useAuth(); 
  const [darkMode, setDarkMode] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [profileName, setProfileName] = useState(user?.name || "");
  const [language, setLanguage] = useState("English");
  const [timeZone, setTimeZone] = useState("GMT+5:30");
  const [themeColor, setThemeColor] = useState("#3B82F6"); 
  const [message, setMessage] = useState({ text: "", type: "" });

  // Handle save action
  const handleSave = () => {
    setMessage({ text: "Settings saved successfully!", type: "success" });
    setTimeout(() => setMessage({ text: "", type: "" }), 3000);
  };

  return (
    <div className="p-6 bg-gray-100 dark:bg-gray-900 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">Settings</h1>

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

      {/* User Info Card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 mb-6">
        <h2 className="text-xl font-semibold mb-4 text-blue-600 dark:text-blue-400 flex items-center gap-2">
          <FaUserCircle /> Account Info
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label className="mb-1 text-gray-700 dark:text-gray-300">Name</label>
            <input
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="border px-3 py-2 rounded w-full bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
          </div>
          <div className="flex flex-col">
            <label className="mb-1 text-gray-700 dark:text-gray-300">Email</label>
            <input
              type="email"
              value={user?.email || ""}
              readOnly
              className="border px-3 py-2 rounded w-full bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 cursor-not-allowed"
            />
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 mb-6">
        <h2 className="text-xl font-semibold mb-4 text-blue-600 dark:text-blue-400 flex items-center gap-2">
          <FaBell /> Preferences
        </h2>
        <div className="flex flex-col gap-4">
          {/* Email Notifications */}
          <div className="flex justify-between items-center">
            <span className="text-gray-700 dark:text-gray-300">Email Notifications</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={() => setEmailNotifications(!emailNotifications)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500 dark:peer-focus:ring-blue-400 rounded-full peer dark:bg-gray-700 peer-checked:bg-green-500 transition-all"></div>
            </label>
          </div>

          {/* Dark Mode */}
          <div className="flex justify-between items-center">
            <span className="text-gray-700 dark:text-gray-300">Dark Mode</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={darkMode}
                onChange={() => setDarkMode(!darkMode)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500 dark:peer-focus:ring-blue-400 rounded-full peer dark:bg-gray-700 peer-checked:bg-blue-600 transition-all flex items-center justify-center text-white">
                {darkMode ? <FaMoon className="text-sm" /> : <FaSun className="text-sm" />}
              </div>
            </label>
          </div>

          {/* Language */}
          <div className="flex flex-col">
            <label className="mb-1 text-gray-700 dark:text-gray-300 flex items-center gap-1">
              <FaGlobe /> Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="border px-3 py-2 rounded w-full bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              <option>English</option>
            </select>
          </div>

          {/* Time Zone */}
          <div className="flex flex-col">
            <label className="mb-1 text-gray-700 dark:text-gray-300 flex items-center gap-1">
              <FaClock /> Time Zone
            </label>
            <select
              value={timeZone}
              onChange={(e) => setTimeZone(e.target.value)}
              className="border px-3 py-2 rounded w-full bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
            <option value="PST">Pacific Standard Time (GMT-8:00)</option>
            <option value="MST">Mountain Standard Time (GMT-7:00)</option>
            <option value="CST">Central Standard Time (GMT-6:00)</option>
            <option value="EST">Eastern Standard Time (GMT-5:00)</option>
            <option value="AKST">Alaska Standard Time (GMT-9:00)</option>
            <option value="HST">Hawaii-Aleutian Standard Time (GMT-10:00)</option>
            </select>
          </div>

          {/* Theme Color */}
          <div className="flex flex-col">
            <label className="mb-1 text-gray-700 dark:text-gray-300 flex items-center gap-1">
              <FaPalette /> Theme Color
            </label>
            <input
              type="color"
              value={themeColor}
              onChange={(e) => setThemeColor(e.target.value)}
              className="w-16 h-10 p-0 border-0 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="bg-blue-600 text-white px-6 py-2 rounded-xl flex items-center gap-2 hover:bg-blue-700 transition"
        >
          <FaSave /> Save Settings
        </button>
      </div>
    </div>
  );
};

export default Settings;
