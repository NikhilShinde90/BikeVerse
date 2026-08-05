import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import "../styles/Auth.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      toast.warning("Please enter email and password");
      return;
    }

    try {
      const res = await api.post("/auth/login", {
        email,
        password,
      });

      const user = res.data;

      if (user.role !== "ADMIN") {
        toast.error("Please login using Admin Login.");
        return;
      }

      localStorage.setItem("user", JSON.stringify(user));

      window.dispatchEvent(new Event("userChanged"));

      toast.success(`Welcome Admin ${user.name} 👑`);

      setTimeout(() => {
        navigate("/admin/dashboard");
      }, 1200);

    } catch (err) {
      console.error(err);
      toast.error("Invalid Admin Credentials");
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">

        <h2>
          ADMIN <span>LOGIN</span>
        </h2>

        <div className="input-group">
          <input
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="input-group">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "18px",
            color: "#fff",
            fontSize: "14px",
          }}
        >
          <label style={{ cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={showPassword}
              onChange={() => setShowPassword(!showPassword)}
              style={{ marginRight: "8px" }}
            />
            Show Password
          </label>

          <button
            type="button"
            aria-label="Reset your password"
            style={{
              color: "#fb641b",
              cursor: "pointer",
              background: "none",
              border: 0,
              padding: 0,
            }}
            onClick={() => navigate("/reset-password?role=admin")}
          >
            Forgot Password?
          </button>
        </div>

        <button
          className="auth-btn"
          onClick={handleLogin}
        >
          Login
        </button>

        <div className="auth-link">
          Admin access only
        </div>

      </div>
    </div>
  );
}

export default AdminLogin;
