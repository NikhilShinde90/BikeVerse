import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Auth.css";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

 const handleLogin = async () => {
  try {
    const res = await api.post("/auth/login", {
      email,
      password,
    });

    //  Save user
    localStorage.setItem("user", JSON.stringify(res.data));

    //  IMPORTANT (this fixes navbar refresh issue)
    window.dispatchEvent(new Event("userChanged"));

    //  Redirect
    navigate("/");

  } catch (err) {
    console.error(err);
    alert("Invalid credentials");
  }
};
  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h2>User Login</h2>

        <div className="input-group">
          <input
            type="email"
            placeholder="Enter Email"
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

export default Login;