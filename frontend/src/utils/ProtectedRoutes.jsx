import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router"; 

const ProtectedRoutes = ({ children, requiredRoles = [] }) => {
  const { user, isAuthenticated } = useAuth();

  // If not logged in
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  // If role restricted
  if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Render children when authorized
  return children;
};

export default ProtectedRoutes;
