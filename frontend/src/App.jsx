import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router';
import Root from './utils/Root';
import Login from './pages/Login';
import ProtectedRoutes from './utils/ProtectedRoutes';
import Dashboard from './pages/Dashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import Categories from './components/Categories';
import Brands from './components/Brands';
import Suppliers from './components/Suppliers';
import Products from './components/Products';
import Users from './components/Users';
import Transactions from './components/Transactions';
import Settings from './components/Settings';
import Tasks from './components/Tasks';
import SummaryDashboard from './components/SummaryDashboard';
import SummaryEmployeeDashboard from './components/SummaryEmployeeDashboard';

function App() {
  return (
    <Router>
      <Routes>
        {/* Root Landing Page */}
        <Route path="/" element={<Root />} />

        {/* Admin Dashboard */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoutes requiredRoles={['admin']}>
              <Dashboard />
            </ProtectedRoutes>
          }
        >
          <Route index element={<SummaryDashboard />} />
          <Route path="categories" element={<Categories />} />
          <Route path="brands" element={<Brands />} />
          <Route path="products" element={<Products />} />
          <Route path="suppliers" element={<Suppliers />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="users" element={<Users />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Employee Dashboard */}
        <Route
          path="/employee-dashboard"
          element={
            <ProtectedRoutes requiredRoles={['employee']}>
              <EmployeeDashboard />
            </ProtectedRoutes>
          }
        >
          <Route index element={<SummaryEmployeeDashboard />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="products" element={<Products />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Auth & Unauthorized */}
        <Route path="/login" element={<Login />} />
        <Route
          path="/unauthorized"
          element={<h1 className="font-bold text-3xl mt-2 ml-20">Unauthorized</h1>}
        />
      </Routes>
    </Router>
  );
}

export default App;
