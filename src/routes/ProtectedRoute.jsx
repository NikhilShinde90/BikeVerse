
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, role }) => {
  let storedUser = null;
  let userObj = null;

  try {
    const roleKey = role ? role.toLowerCase() : "user";
    storedUser = localStorage.getItem(roleKey) || localStorage.getItem("user");
    if (storedUser) {
      userObj = JSON.parse(storedUser);
    }
  } catch (err) {
    console.error("ProtectedRoute storage/JSON parse error:", err);
  }

  // ❌ No user found
  if (!storedUser || !userObj) {
    return <Navigate to="/login/user" replace />;
  }

  // ❌ Role missing
  if (!userObj.role) {
    return <Navigate to="/" replace />;
  }

  // ✅ Safe role check
  if (role && userObj.role.toUpperCase() !== role.toUpperCase()) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export const AdminProtectedRoute = ({ children, role = "ADMIN" }) => {
  return <ProtectedRoute role={role}>{children}</ProtectedRoute>;
};

export default ProtectedRoute;

