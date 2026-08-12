import { createContext, useState, useContext, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem("iwm-user");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
      console.error("Failed to parse stored user:", error);
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem("iwm-token") || null);

  // Sync auth across tabs
  useEffect(() => {
    const syncAuth = () => {
      const storedUser = localStorage.getItem("iwm-user");
      const storedToken = localStorage.getItem("iwm-token");

      if (storedToken && isTokenValid(storedToken)) {
        setUser(storedUser ? JSON.parse(storedUser) : null);
        setToken(storedToken);
      } else {
        logout();
      }
    };

    window.addEventListener("storage", syncAuth);
    return () => window.removeEventListener("storage", syncAuth);
  }, []);

  // Login: store user data + JWT token
  const login = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem("iwm-user", JSON.stringify(userData));
    localStorage.setItem("iwm-token", jwtToken);
  };

  // Logout: clear user + token
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("iwm-user");
    localStorage.removeItem("iwm-token");
  };

  // Check if logged in
  const isAuthenticated = () => !!token;

  // Check if user is admin
  const isAdmin = () => user?.role === "admin";

  // Check if user is employee
  const isEmployee = () => user?.role === "employee";

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated, isAdmin, isEmployee }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthProvider;
