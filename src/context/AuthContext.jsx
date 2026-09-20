/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadStoredAuth = () => {
    try {
      const storedAdmin = localStorage.getItem("admin");
      const storedDealer = localStorage.getItem("dealer");
      const storedUser = localStorage.getItem("user");

      if (storedAdmin) {
        const parsed = JSON.parse(storedAdmin);
        setUser(parsed);
        setRole("ADMIN");
      } else if (storedDealer) {
        const parsed = JSON.parse(storedDealer);
        setUser(parsed);
        setRole("DEALER");
      } else if (storedUser) {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
        setRole(parsed?.role?.toUpperCase() || "USER");
      } else {
        setUser(null);
        setRole(null);
      }
    } catch (err) {
      console.error("AuthContext init error:", err);
      setUser(null);
      setRole(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStoredAuth();

    const handleAuthChange = () => loadStoredAuth();
    window.addEventListener("userChanged", handleAuthChange);
    window.addEventListener("storage", handleAuthChange);

    return () => {
      window.removeEventListener("userChanged", handleAuthChange);
      window.removeEventListener("storage", handleAuthChange);
    };
  }, []);

  const login = (userData, roleKey = "user") => {
    const normalizedKey = roleKey.toLowerCase();
    const formattedRole = roleKey.toUpperCase();
    const userWithRole = { ...userData, role: formattedRole };

    localStorage.setItem(normalizedKey, JSON.stringify(userWithRole));
    if (normalizedKey !== "user") {
      localStorage.setItem("user", JSON.stringify(userWithRole));
    }

    setUser(userWithRole);
    setRole(formattedRole);
    window.dispatchEvent(new Event("userChanged"));
  };

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("dealer");
    localStorage.removeItem("admin");
    setUser(null);
    setRole(null);
    window.dispatchEvent(new Event("userChanged"));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
        isAdmin: role === "ADMIN",
        isDealer: role === "DEALER",
        isUser: role === "USER",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export { useAuth } from "./useAuth";
export default AuthContext;
