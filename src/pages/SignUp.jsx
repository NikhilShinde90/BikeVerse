import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { signupUser } from "../services/authService";

import {
  FiArrowRight,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiShield,
  FiUser,
  FiCheck,
} from "react-icons/fi";

import "../styles/Auth.css";

function SignUp() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] =
    useState(false);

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

    if (
      !form.name ||
      !form.email ||
      !form.password
    ) {
      toast.warning(
        "Please fill all fields"
      );

      return false;
    }


    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


    if (!emailRegex.test(form.email)) {

      toast.error(
        "Enter a valid email address"
      );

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

      toast.success(
        "Registration Successful 🎉"
      );


      setTimeout(() => {

        if (form.role === "ADMIN") {

          navigate("/login/admin");

        } else if (
          form.role === "DEALER"
        ) {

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


  const handleLoginNavigation = () => {

    if (form.role === "ADMIN") {

      navigate("/login/admin");

    } else if (
      form.role === "DEALER"
    ) {

      navigate("/login/dealer");

    } else {

      navigate("/login/user");

    }
  };


  return (
    <main className="auth-page">

      {/* ==================================================
          BACKGROUND
      ================================================== */}

      <div className="auth-background">

        <div className="auth-orb auth-orb-one"></div>

        <div className="auth-orb auth-orb-two"></div>

        <div className="auth-grid"></div>

      </div>


      <div className="auth-layout signup-layout">


        {/* =================================================
            INTRO
        ================================================= */}

        <section className="auth-intro">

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
              JOIN BIKEVERSE
            </span>

            <h1>
              Start your
              <br />
              riding journey.
            </h1>

            <p>
              Create your account and unlock
              a smarter way to discover,
              compare and buy motorcycles.
            </p>


            <div className="auth-benefits">

              <div>
                <span className="benefit-check">
                  <FiCheck />
                </span>

                <span>
                  Discover premium bikes
                </span>
              </div>


              <div>
                <span className="benefit-check">
                  <FiCheck />
                </span>

                <span>
                  Save your favourite rides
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
            SIGNUP CARD
        ================================================= */}

        <section className="auth-card">

          <div className="auth-card-header">

            <div className="auth-icon">
              <FiUser />
            </div>

            <div>

              <span className="auth-card-label">
                NEW ACCOUNT
              </span>

              <h2>
                Create <span>Account</span>
              </h2>

            </div>

          </div>


          <p className="auth-card-description">
            Join BikeVerse in just a few steps.
          </p>


          <form onSubmit={handleSubmit}>


            {/* NAME */}

            <div className="auth-field">

              <label htmlFor="signup-name">
                Full Name
              </label>

              <div className="auth-input">

                <FiUser />

                <input
                  id="signup-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                />

              </div>

            </div>


            {/* EMAIL */}

            <div className="auth-field">

              <label htmlFor="signup-email">
                Email Address
              </label>

              <div className="auth-input">

                <FiMail />

                <input
                  id="signup-email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                />

              </div>

            </div>


            {/* PASSWORD */}

            <div className="auth-field">

              <label htmlFor="signup-password">
                Password
              </label>

              <div className="auth-input">

                <FiLock />

                <input
                  id="signup-password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  name="password"
                  placeholder="Create a strong password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  className="password-toggle"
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

              <small className="field-hint">
                8+ characters · uppercase · number · special character
              </small>

            </div>


            {/* ROLE */}

            <div className="auth-field">

              <label htmlFor="signup-role">
                Account Type
              </label>

              <div className="auth-input">

                <FiShield />

                <select
                  id="signup-role"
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

            </div>


            {/* CREATE BUTTON */}

            <button
              type="submit"
              className="auth-btn"
            >
              Create Account
              <FiArrowRight />
            </button>

          </form>


          {/* LOGIN */}

          <div className="auth-link">

            <span>
              Already have an account?
            </span>

            <button
              type="button"
              onClick={handleLoginNavigation}
            >
              Login
            </button>

          </div>

        </section>

      </div>

    </main>
  );
}

export default SignUp;