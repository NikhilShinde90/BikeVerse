import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import "../styles/Auth.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
  if (!email.trim() || !password) {
    toast.warning("Please enter email and password");
    return;
  }

  try {
    setLoading(true);

    const res = await api.post("/auth/login", {
      email: email.trim().toLowerCase(),
      password: password,
    });

    const user = res.data;

    // IMPORTANT: backend uses "status"
    if (!user.status) {
      toast.error(user.message || "Invalid Email or Password");
      return;
    }

    if (user.role?.toUpperCase() !== "USER") {
  toast.error("Please login using the correct login portal.");
  return;
}

const loggedInUser = {
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
};

localStorage.setItem("user", JSON.stringify(loggedInUser));

window.dispatchEvent(new Event("userChanged"));

toast.success(`Welcome ${loggedInUser.name || "User"} 👋`);

setTimeout(() => {
  navigate("/");
}, 1000);

  } catch (err) {
    if (err.response?.status === 401) {
      toast.error("Invalid Email or Password");
    } else if (err.response?.status === 403) {
      toast.error("Access denied");
    } else if (err.response?.data?.message) {
      toast.error(err.response.data.message);
    } else if (!err.response) {
      toast.error("Cannot connect to AutoVerse backend");
    } else {
      toast.error("Login failed. Please try again.");
    }
  } finally {
    setLoading(false);
  }
};

  // Enter key login
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div className="auth-wrapper">

      <div className="auth-card">

        <h2>
          USER <span>LOGIN</span>
        </h2>

        {/* EMAIL */}
        <div className="input-group">
          <input
            type="email"
            placeholder="Enter Email Address"
            value={email}
            autoComplete="email"
            onChange={(e) =>
              setEmail(e.target.value)
            }
            onKeyDown={handleKeyDown}
          />
        </div>

        {/* PASSWORD */}
        <div className="input-group">
          <input
            type={
              showPassword
                ? "text"
                : "password"
            }
            placeholder="Enter Password"
            value={password}
            autoComplete="current-password"
            onChange={(e) =>
              setPassword(e.target.value)
            }
            onKeyDown={handleKeyDown}
          />
        </div>

        {/* OPTIONS */}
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

          <label
            style={{
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={showPassword}
              onChange={() =>
                setShowPassword(
                  !showPassword
                )
              }
              style={{
                marginRight: "8px",
              }}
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
            onClick={() =>
              navigate(
                "/reset-password?role=user"
              )
            }
          >
            Forgot Password?
          </button>

        </div>

        {/* LOGIN BUTTON */}
        <button
          className="auth-btn"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading
            ? "Logging in..."
            : "Login"}
        </button>

        {/* REGISTER */}
        <div className="auth-link">

          Don't have an account?

          <span
            onClick={() =>
              navigate("/signup")
            }
          >
            {" "}Register
          </span>

        </div>

      </div>

    </div>
  );
}

export default Login;