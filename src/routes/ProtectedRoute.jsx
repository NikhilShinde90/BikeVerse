
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, role }) => {
  let storedUser = null;

  // ✅ Check based on role
  if (role === "DEALER") {
    storedUser = localStorage.getItem("dealer");
  } else {
    storedUser = localStorage.getItem("user");
  }

  // ❌ No user found
  if (!storedUser) {
    return <Navigate to="/" />;
  }

  const user = JSON.parse(storedUser);

  // ❌ Role missing
  if (!user.role) {
    return <Navigate to="/" />;
  }

  // ✅ Safe role check
  if (
    role &&
    user.role.toUpperCase() !== role.toUpperCase()
  ) {
    return <Navigate to="/" />;
  }

  return children;
};


const AdminProtectedRoute = ({ children, role }) => {
  const adminData = JSON.parse(localStorage.getItem("admin"));

  // ❌ Not logged in
  if (!adminData) {
    return <Navigate to="/admin/login" />;
  }

  // ❌ Role mismatch
  if (role && adminData.role !== role) {
    return <Navigate to="/" />;
  }

  // ✅ Access granted
  return children;
};


export default ProtectedRoute;
