import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

import {
  FiArrowRight,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiShield,
  FiCheck,
} from "react-icons/fi";

import "../styles/Auth.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  /* =====================================================
     LOGIN
  ===================================================== */

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      toast.warning("Please enter email and password");
      return;
    }

    try {
      setLoading(true);

      const res = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      const user = res.data;

      if (!user.status) {
        toast.error(
          user.message || "Invalid Admin Credentials"
        );
        return;
      }

      if (user.role?.toUpperCase() !== "ADMIN") {
        toast.error(
          "Please login using Admin Login."
        );
        return;
      }

      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );

      window.dispatchEvent(
        new Event("userChanged")
      );

      toast.success(
        `Welcome Admin ${user.name || ""} 👑`
      );

      setTimeout(() => {
        navigate("/admin/dashboard");
      }, 1000);

    } catch (err) {

      console.error(err);

      if (err.response?.status === 401) {
        toast.error("Invalid Admin Credentials");
      } else if (err.response?.data?.message) {
        toast.error(
          err.response.data.message
        );
      } else if (!err.response) {
        toast.error(
          "Cannot connect to BikeVerse backend"
        );
      } else {
        toast.error(
          "Admin login failed. Please try again."
        );
      }

    } finally {
      setLoading(false);
    }
  };


  /* =====================================================
     ENTER KEY
  ===================================================== */

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleLogin(e);
    }
  };


  return (
    <main className="auth-page">

      {/* =================================================
          BACKGROUND
      ================================================= */}

      <div className="auth-background">

        <div className="auth-orb auth-orb-one"></div>

        <div className="auth-orb auth-orb-two"></div>

        <div className="auth-grid"></div>

      </div>


      {/* =================================================
          MAIN LAYOUT
      ================================================= */}

      <div className="auth-layout">


        {/* =================================================
            LEFT SIDE
        ================================================= */}

        <section className="auth-intro">

          {/* BRAND */}

          <div className="auth-brand">

            <span className="brand-mark">
              B
            </span>

            <span>
              Bike<span>Verse</span>
            </span>

          </div>


          <div className="auth-intro-content">

            <span className="auth-eyebrow">
              ADMIN PORTAL
            </span>


            <h1>
              Manage the
              <br />
              BikeVerse
              <br />
              ecosystem.
            </h1>


            <p>
              Access your administrative dashboard
              to manage users, dealers, motorcycles,
              orders and platform activity.
            </p>


            <div className="auth-benefits">


              <div>

                <span className="benefit-check">
                  <FiCheck />
                </span>

                <span>
                  Secure administrative access
                </span>

              </div>


              <div>

                <span className="benefit-check">
                  <FiCheck />
                </span>

                <span>
                  Manage platform operations
                </span>

              </div>


              <div>

                <span className="benefit-check">
                  <FiCheck />
                </span>

                <span>
                  Monitor BikeVerse activity
                </span>

              </div>


            </div>

          </div>

        </section>


        {/* =================================================
            ADMIN LOGIN CARD
        ================================================= */}

        <section className="auth-card">


          {/* HEADER */}

          <div className="auth-card-header">

            <div className="auth-icon">
              <FiShield />
            </div>


            <div>

              <span className="auth-card-label">
                RESTRICTED ACCESS
              </span>

              <h2>
                Admin <span>Login</span>
              </h2>

            </div>

          </div>


          <p className="auth-card-description">
            Sign in with your administrator
            credentials.
          </p>


          {/* =================================================
              FORM
          ================================================= */}

          <form onSubmit={handleLogin}>


            {/* EMAIL */}

            <div className="auth-field">

              <label htmlFor="admin-email">
                Admin Email
              </label>


              <div className="auth-input">

                <FiMail />

                <input
                  id="admin-email"
                  type="email"
                  placeholder="admin@example.com"
                  value={email}
                  autoComplete="email"
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  onKeyDown={handleKeyDown}
                />

              </div>

            </div>


            {/* PASSWORD */}

            <div className="auth-field">

              <label htmlFor="admin-password">
                Admin Password
              </label>


              <div className="auth-input">

                <FiLock />

                <input
                  id="admin-password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Enter your password"
                  value={password}
                  autoComplete="current-password"
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  onKeyDown={handleKeyDown}
                />


                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(
                      !showPassword
                    )
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >

                  {showPassword ? (
                    <FiEyeOff />
                  ) : (
                    <FiEye />
                  )}

                </button>

              </div>

            </div>


            {/* OPTIONS */}

            <div className="auth-options">

              <label className="remember-option">

                <input
                  type="checkbox"
                />

                <span>
                  Keep me signed in
                </span>

              </label>


              <button
                type="button"
                className="forgot-password"
                onClick={() =>
                  navigate(
                    "/reset-password?role=admin"
                  )
                }
              >
                Forgot Password?
              </button>

            </div>


            {/* LOGIN */}

            <button
              type="submit"
              className="auth-btn"
              disabled={loading}
            >

              {loading
                ? "Authenticating..."
                : "Login"}

              {!loading && (
                <FiArrowRight />
              )}

            </button>


          </form>


          {/* SECURITY MESSAGE */}

          <div className="security-notice">

            <FiShield />

            <span>
              Admin access is restricted to
              authorized personnel.
            </span>

          </div>


        </section>

      </div>

    </main>
  );
}

export default AdminLogin;