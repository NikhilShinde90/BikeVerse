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
  FiBriefcase,
  FiCheck,
  FiShield,
} from "react-icons/fi";

import "../styles/Auth.css";

function DealerLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  /* =====================================================
     DEALER LOGIN
  ===================================================== */

  const handleLogin = async (e) => {
    e?.preventDefault();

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

      /* =================================================
         BACKEND STATUS
      ================================================= */

      if (!user.status) {
        toast.error(
          user.message || "Invalid Dealer Credentials"
        );

        return;
      }

      /* =================================================
         DEALER ROLE VALIDATION
      ================================================= */

      if (user.role?.toUpperCase() !== "DEALER") {
        toast.error("Please login using Dealer Login.");
        return;
      }

      /* =================================================
         SAVE DEALER
      ================================================= */

      localStorage.setItem(
        "dealer",
        JSON.stringify(user)
      );

      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );

      /* =================================================
         NAVBAR UPDATE
      ================================================= */

      window.dispatchEvent(
        new Event("userChanged")
      );

      /* =================================================
         SUCCESS
      ================================================= */

      toast.success(
        `Welcome Dealer ${user.name || ""} 🚀`
      );

      setTimeout(() => {
        navigate("/dealer/dashboard");
      }, 1000);

    } catch (err) {
      console.error(err);

      if (err.response?.status === 401) {
        toast.error("Invalid Dealer Credentials");
      } else if (err.response?.data?.message) {
        toast.error(err.response.data.message);
      } else if (!err.response) {
        toast.error(
          "Cannot connect to BikeVerse backend"
        );
      } else {
        toast.error(
          "Dealer login failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     ENTER KEY LOGIN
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


          {/* INTRO CONTENT */}

          <div className="auth-intro-content">

            <span className="auth-eyebrow">
              DEALER PORTAL
            </span>


            <h1>
              Grow your
              <br />
              motorcycle
              <br />
              business.
            </h1>


            <p>
              Manage your inventory, reach riders
              and grow your dealership with
              BikeVerse.
            </p>


            {/* BENEFITS */}

            <div className="auth-benefits">

              <div>

                <span className="benefit-check">
                  <FiCheck />
                </span>

                <span>
                  Manage your bike inventory
                </span>

              </div>


              <div>

                <span className="benefit-check">
                  <FiCheck />
                </span>

                <span>
                  Reach thousands of riders
                </span>

              </div>


              <div>

                <span className="benefit-check">
                  <FiCheck />
                </span>

                <span>
                  Track orders & enquiries
                </span>

              </div>

            </div>

          </div>

        </section>


        {/* =================================================
            DEALER LOGIN CARD
        ================================================= */}

        <section className="auth-card">


          {/* CARD HEADER */}

          <div className="auth-card-header">

            <div className="auth-icon">
              <FiBriefcase />
            </div>


            <div>

              <span className="auth-card-label">
                DEALER ACCOUNT
              </span>

              <h2>
                Dealer <span>Login</span>
              </h2>

            </div>

          </div>


          {/* DESCRIPTION */}

          <p className="auth-card-description">
            Sign in to manage your dealership.
          </p>


          {/* =================================================
              FORM
          ================================================= */}

          <form onSubmit={handleLogin}>


            {/* =================================================
                EMAIL
            ================================================= */}

            <div className="auth-field">

              <label htmlFor="dealer-email">
                Dealer Email
              </label>


              <div className="auth-input">

                <FiMail />

                <input
                  id="dealer-email"
                  type="email"
                  placeholder="dealer@example.com"
                  value={email}
                  autoComplete="email"
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  onKeyDown={handleKeyDown}
                />

              </div>

            </div>


            {/* =================================================
                PASSWORD
            ================================================= */}

            <div className="auth-field">

              <label htmlFor="dealer-password">
                Dealer Password
              </label>


              <div className="auth-input">

                <FiLock />

                <input
                  id="dealer-password"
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


                {/* PASSWORD TOGGLE */}

                <button
                  type="button"
                  className="password-toggle"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  onClick={() =>
                    setShowPassword(
                      !showPassword
                    )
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


            {/* =================================================
                OPTIONS
            ================================================= */}

            <div className="auth-options">


              {/* REMEMBER ME */}

              <label className="remember-option">

                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) =>
                    setRememberMe(
                      e.target.checked
                    )
                  }
                />

                <span>
                  Remember me
                </span>

              </label>


              {/* FORGOT PASSWORD */}

              <button
                type="button"
                className="forgot-password"
                onClick={() =>
                  navigate(
                    "/reset-password?role=dealer"
                  )
                }
              >
                Forgot Password?
              </button>

            </div>


            {/* =================================================
                LOGIN BUTTON
            ================================================= */}

            <button
              type="submit"
              className="auth-btn"
              disabled={loading}
            >

              {loading
                ? "Signing in..."
                : "Login"}

              {!loading && (
                <FiArrowRight />
              )}

            </button>

          </form>


          {/* =================================================
              REGISTER
          ================================================= */}

          <div className="auth-link">

            <span>
              New Dealer?
            </span>


            <button
              type="button"
              onClick={() =>
                navigate("/signup")
              }
            >
              Register Here
            </button>

          </div>


          {/* =================================================
              SECURITY NOTICE
          ================================================= */}

          <div className="security-notice">

            <FiShield />

            <span>
              Dealer access is restricted to
              registered BikeVerse partners.
            </span>

          </div>


        </section>

      </div>

    </main>
  );
}

export default DealerLogin;