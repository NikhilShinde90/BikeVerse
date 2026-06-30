import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signupUser } from "../services/authService";
import "../styles/Auth.css";

const SignUp = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");

    const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "USER",
  });

   const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");

  // this is the Validation function
  const validateForm = (form) => {
    const { name, email, password } = form;

    if (!name || !email || !password) {
      return "Please fill in all fields.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return "Please enter a valid email address.";
    }

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

    if (!passwordRegex.test(password)) {
      return "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character.";
    }

    return null;
  };

  //  CALL validation
  const errorMessage = validateForm(form);
  if (errorMessage) {
    setError(errorMessage);
    return;
  }

  try {
    //  Call API
    await signupUser(form);

    alert("Registration successful");

    //  Redirect AFTER success
    if (form.role === "ADMIN") {
      navigate("/login/admin");
    } else if (form.role === "DEALER") {
      navigate("/login/dealer");
    } else {
      navigate("/login/user");
    }

  } catch (err) {
    console.error("Signup failed:", err);

    setError(
      err.response?.data?.message ||
      "Registration failed. Please try again."
    );
  }
};

  return (
    <div className="auth-wrapper">
      <div className="auth-card fade-in">
        <h2>
          CREATE <span>ACCOUNT</span>
        </h2>

       

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input
              name="name"
              placeholder="Name"
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                })
              }
            />
          </div>

          <div className="input-group">
            <input
              name="email"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  email: e.target.value,
                })
              }
            />
          </div>

          <div className="input-group">
            <input
              name="password"
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) =>
                setForm({
                  ...form,
                  password: e.target.value,
                })
              }
            />
          </div>

          {/*  Role dropdown */}
          <div className="input-group">
            <select
              style={{
                width: "100%",
                padding: "16px 20px",
                borderRadius: "12px",
                border: "1px solid var(--border-subtle)",
                background: "rgba(0,0,0,0.4)",
                color: "var(--text-primary)",
                fontSize: "1rem",
              }}
              value={form.role}
              onChange={(e) =>
                setForm({
                  ...form,
                  role: e.target.value,
                })
              }
            >
              <option value="USER">User</option>
              <option value="DEALER">Dealer</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

           {error && (
          <p
            style={{
              color: "#ff4d4d",
              marginBottom: "16px",
              fontSize: "0.9rem",
            }}
          >
            {error}
          </p>
        )}

          <button type="submit" className="auth-btn">
            Register
          </button>
        </form>
      </div>
    </div>
  );
};

export default SignUp;