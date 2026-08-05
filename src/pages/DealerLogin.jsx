import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import "../styles/Auth.css";

function DealerLogin() {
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

      if (user.role !== "DEALER") {
        toast.error("Please login using Dealer Login.");
        return;
      }

      localStorage.setItem("dealer", JSON.stringify(user));
      localStorage.setItem("user", JSON.stringify(user));

      window.dispatchEvent(new Event("userChanged"));

      toast.success(`Welcome Dealer ${user.name} 🚀`);

      setTimeout(() => {
        navigate("/dealer/dashboard");
      }, 1200);

    } catch (err) {
      console.error(err);
      toast.error("Invalid Dealer Credentials");
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">

        <h2>
          DEALER <span>LOGIN</span>
        </h2>

        <div className="input-group">
          <input
            type="email"
            placeholder="Dealer Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="input-group">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Dealer Password"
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
            onClick={() => navigate("/reset-password?role=dealer")}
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
          New Dealer?
          <span onClick={() => navigate("/signup")}>
            {" "}Register Here
          </span>
        </div>

      </div>
    </div>
  );
}

export default DealerLogin;
