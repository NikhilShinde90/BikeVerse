import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Auth.css";
import api from "../services/api";

function DealerLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const res = await api.post("/auth/login", {
        email,
        password,
      });

      const user = res.data;

      if (user.status && user.role === "DEALER") {
        localStorage.setItem(
          "dealer",
          JSON.stringify({
            name: user.name,
            email: user.email,
            role: user.role,
          })
        );

        navigate("/dealer/dashboard");
      } else {
        alert("Invalid dealer credentials");
      }

    } catch (err) {
      console.error(err);
      alert("Login failed");
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h2>Dealer Login</h2>

        <div className="input-group">
          <input
            type="email"
            placeholder="Enter Dealer Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="input-group">
          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button className="auth-btn" onClick={handleLogin}>
          Login
        </button>
      </div>
    </div>
  );
}

export default DealerLogin;