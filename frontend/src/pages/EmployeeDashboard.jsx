import React from 'react';
import EmployeeSidebar from '../components/EmployeeSidebar'; 
import { Outlet } from 'react-router';

// Employee Dashboard component that includes a sidebar and an outlet for nested routes
const EmployeeDashboard = () => {
  return (
    <div>
      <div className="flex">
        <EmployeeSidebar />

        <div className="flex-1 ml-16 md:ml-64 bg-gray-100 min-h-screen p-4">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
