import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { signupUser } from "../services/authService";
import "../styles/Auth.css";

function SignUp() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "USER",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const validateForm = () => {
    if (!form.name || !form.email || !form.password) {
      toast.warning("Please fill all fields");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(form.email)) {
      toast.error("Enter a valid email address");
      return false;
    }

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

    if (!passwordRegex.test(form.password)) {
      toast.error(
        "Password must contain uppercase, lowercase, number & special character."
      );
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      await signupUser(form);

      toast.success("Registration Successful 🎉");

      setTimeout(() => {
        if (form.role === "ADMIN") {
          navigate("/login/admin");
        } else if (form.role === "DEALER") {
          navigate("/login/dealer");
        } else {
          navigate("/login/user");
        }
      }, 1200);

    } catch (err) {
      console.error(err);

      toast.error(
        err.response?.data?.message ||
          "Registration Failed"
      );
    }
  };

  return (
    <div className="auth-wrapper">

      <div className="auth-card">

        <h2>
          CREATE <span>ACCOUNT</span>
        </h2>

        <form onSubmit={handleSubmit}>

          <div className="input-group">
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
            />
          </div>

          <div
            style={{
              color: "#fff",
              marginBottom: "20px",
              fontSize: "14px",
            }}
          >
            <label>
              <input
                type="checkbox"
                checked={showPassword}
                onChange={() =>
                  setShowPassword(!showPassword)
                }
                style={{
                  marginRight: "8px",
                }}
              />
              Show Password
            </label>
          </div>

          <div className="input-group">

            <select
              name="role"
              value={form.role}
              onChange={handleChange}
            >
              <option value="USER">
                User
              </option>

              <option value="DEALER">
                Dealer
              </option>

              <option value="ADMIN">
                Admin
              </option>

            </select>

          </div>

          <button
            type="submit"
            className="auth-btn"
          >
            Create Account
          </button>

        </form>

        <div className="auth-link">

          Already have an account?

          <span
            onClick={() => {
              if (form.role === "ADMIN") {
                navigate("/login/admin");
              } else if (form.role === "DEALER") {
                navigate("/login/dealer");
              } else {
                navigate("/login/user");
              }
            }}
          >
            {" "}Login
          </span>

        </div>

      </div>

    </div>
  );
}

export default SignUp;