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
  FiUser,
} from "react-icons/fi";

import "../styles/Auth.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);


  /* =====================================================
     LOGIN
  ===================================================== */

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      toast.warning(
        "Please enter email and password"
      );
      return;
    }

    try {
      setLoading(true);

      const res = await api.post(
        "/auth/login",
        {
          email: email.trim().toLowerCase(),
          password,
        }
      );

      const user = res.data;


      /* ===============================================
         BACKEND STATUS
      =============================================== */

      if (!user.status) {
        toast.error(
          user.message ||
          "Invalid Email or Password"
        );

        return;
      }


      /* ===============================================
         USER ROLE CHECK
      =============================================== */

      if (
        user.role?.toUpperCase() !== "USER"
      ) {
        toast.error(
          "Please login using the correct login portal."
        );

        return;
      }


      /* ===============================================
         SAVE USER
      =============================================== */

      const loggedInUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };

      localStorage.setItem(
        "user",
        JSON.stringify(loggedInUser)
      );


      window.dispatchEvent(
        new Event("userChanged")
      );


      toast.success(
        `Welcome ${
          loggedInUser.name || "User"
        } 👋`
      );


      setTimeout(() => {
        navigate("/");
      }, 1000);


    } catch (err) {

      console.error(err);

      if (err.response?.status === 401) {

        toast.error(
          "Invalid Email or Password"
        );

      } else if (
        err.response?.status === 403
      ) {

        toast.error("Access denied");

      } else if (
        err.response?.data?.message
      ) {

        toast.error(
          err.response.data.message
        );

      } else if (!err.response) {

        toast.error(
          "Cannot connect to BikeVerse backend"
        );

      } else {

        toast.error(
          "Login failed. Please try again."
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


  /* =====================================================
     RENDER
  ===================================================== */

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


          {/* INTRO */}

          <div className="auth-intro-content">

            <span className="auth-eyebrow">
              WELCOME BACK
            </span>


            <h1>
              Your next
              <br />
              ride starts
              <br />
              here.
            </h1>


            <p>
              Sign in to discover premium
              motorcycles, compare specifications,
              manage your favourites and track
              your orders.
            </p>


            {/* BENEFITS */}

            <div className="auth-benefits">


              <div>

                <span className="benefit-check">
                  <FiCheck />
                </span>

                <span>
                  Explore premium motorcycles
                </span>

              </div>


              <div>

                <span className="benefit-check">
                  <FiCheck />
                </span>

                <span>
                  Compare bikes and specifications
                </span>

              </div>


              <div>

                <span className="benefit-check">
                  <FiCheck />
                </span>

                <span>
                  Track your orders easily
                </span>

              </div>


            </div>

          </div>

        </section>


        {/* =================================================
            LOGIN CARD
        ================================================= */}

        <section className="auth-card">


          {/* CARD HEADER */}

          <div className="auth-card-header">

            <div className="auth-icon">
              <FiUser />
            </div>


            <div>

              <span className="auth-card-label">
                MEMBER ACCESS
              </span>

              <h2>
                User <span>Login</span>
              </h2>

            </div>

          </div>


          <p className="auth-card-description">
            Sign in to continue your BikeVerse
            journey.
          </p>


          {/* =================================================
              FORM
          ================================================= */}

          <form onSubmit={handleLogin}>


            {/* EMAIL */}

            <div className="auth-field">

              <label htmlFor="user-email">
                Email Address
              </label>


              <div className="auth-input">

                <FiMail />


                <input
                  id="user-email"
                  type="email"
                  placeholder="you@example.com"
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

              <label htmlFor="user-password">
                Password
              </label>


              <div className="auth-input">

                <FiLock />


                <input
                  id="user-password"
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


            {/* OPTIONS */}

            <div className="auth-options">

              <label className="remember-option">

                <input
                  type="checkbox"
                />

                <span>
                  Remember me
                </span>

              </label>


              <button
                type="button"
                className="forgot-password"
                onClick={() =>
                  navigate(
                    "/reset-password?role=user"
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
                ? "Logging in..."
                : "Login"}

              {!loading && (
                <FiArrowRight />
              )}

            </button>


          </form>


          {/* REGISTER */}

          <div className="auth-link">

            <span>
              Don't have an account?
            </span>


            <button
              type="button"
              onClick={() =>
                navigate("/signup")
              }
            >
              Create Account
            </button>

          </div>


          {/* SECURITY */}

          <div className="security-notice">

            <FiShield />

            <span>
              Your account information is
              securely protected.
            </span>

          </div>


        </section>

      </div>

    </main>
  );
}

export default Login;