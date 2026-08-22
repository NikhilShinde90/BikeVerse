import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiEye,
  FiEyeOff,
  FiKey,
  FiLock,
  FiMail,
  FiRefreshCw,
  FiShield,
} from "react-icons/fi";

import {
  requestPasswordResetOTP,
  verifyPasswordResetOTP,
  resetPasswordWithOTP,
} from "../services/authService";

import "../styles/Auth.css";


const loginPaths = {
  admin: "/login/admin",
  dealer: "/login/dealer",
  user: "/login/user",
};


function ResetPassword() {

  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  const role = searchParams.get("role") || "user";

  const loginPath =
    loginPaths[role] || loginPaths.user;


  /* =====================================================
     STATE
  ===================================================== */

  const [step, setStep] = useState("email");

  const [email, setEmail] = useState("");

  const [otp, setOtp] = useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [otpTimer, setOtpTimer] =
    useState(0);


  /* =====================================================
     OTP TIMER
  ===================================================== */

  useEffect(() => {

    let interval;

    if (otpTimer > 0) {

      interval = setInterval(() => {

        setOtpTimer((timer) => timer - 1);

      }, 1000);
    }

    return () => {

      if (interval) {
        clearInterval(interval);
      }

    };

  }, [otpTimer]);


  /* =====================================================
     STEP
  ===================================================== */

  const stepNumber =
    step === "email"
      ? "1"
      : step === "otp"
      ? "2"
      : "3";


  /* =====================================================
     REQUEST OTP
  ===================================================== */

  const handleRequestOTP = async (event) => {

    event.preventDefault();

    if (!email.trim()) {

      toast.warning(
        "Please enter your email"
      );

      return;
    }


    try {

      setSubmitting(true);


      const response =
        await requestPasswordResetOTP(
          email.trim()
        );


      toast.success(
        response.data?.message ||
        "OTP generated successfully. Check your email."
      );


      setStep("otp");

      setOtpTimer(300);

    } catch (error) {

      const message =
        error.response?.data?.message;


      toast.error(
        message ||
        "Cannot reach the BikeVerse backend."
      );

    } finally {

      setSubmitting(false);

    }
  };


  /* =====================================================
     VERIFY OTP
  ===================================================== */

  const handleVerifyOTP = async (event) => {

    event.preventDefault();


    if (!otp) {

      toast.warning(
        "Please enter the OTP"
      );

      return;
    }


    if (otp.length !== 6) {

      toast.warning(
        "OTP must be 6 digits"
      );

      return;
    }


    try {

      setSubmitting(true);


      await verifyPasswordResetOTP(
        email,
        otp
      );


      toast.success(
        "OTP verified successfully!"
      );


      setStep("password");

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
        "Invalid OTP. Please try again."
      );

    } finally {

      setSubmitting(false);

    }
  };


  /* =====================================================
     RESET PASSWORD
  ===================================================== */

  const handleResetPassword = async (event) => {

    event.preventDefault();


    if (
      !newPassword ||
      !confirmPassword
    ) {

      toast.warning(
        "Please enter your new password"
      );

      return;
    }


    if (newPassword.length < 6) {

      toast.warning(
        "Password must be at least 6 characters"
      );

      return;
    }


    if (
      newPassword !==
      confirmPassword
    ) {

      toast.error(
        "Passwords do not match"
      );

      return;
    }


    try {

      setSubmitting(true);


      await resetPasswordWithOTP(
        email,
        otp,
        newPassword
      );


      toast.success(
        "Password reset successfully! Redirecting..."
      );


      setTimeout(() => {

        navigate(loginPath);

      }, 1500);

    } catch (error) {

      toast.error(
        error.response?.data?.message ||
        "Failed to reset password"
      );

    } finally {

      setSubmitting(false);

    }
  };


  /* =====================================================
     RESEND OTP
  ===================================================== */

  const handleResendOTP = async () => {

    try {

      setSubmitting(true);


      await requestPasswordResetOTP(
        email
      );


      toast.success(
        "OTP resent successfully!"
      );


      setOtpTimer(300);

    } catch (error) {

      toast.error(
        "Failed to resend OTP"
      );

    } finally {

      setSubmitting(false);

    }
  };


  /* =====================================================
     START OVER
  ===================================================== */

  const handleStartOver = () => {

    setStep("email");

    setOtp("");

    setNewPassword("");

    setConfirmPassword("");

    setOtpTimer(0);

  };


  /* =====================================================
     FORMAT TIMER
  ===================================================== */

  const formatTimer = () => {

    const minutes =
      Math.floor(otpTimer / 60);

    const seconds =
      (otpTimer % 60)
        .toString()
        .padStart(2, "0");

    return `${minutes}:${seconds}`;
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
          LAYOUT
      ================================================= */}

      <div className="auth-layout">


        {/* =================================================
            LEFT INTRO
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

              ACCOUNT SECURITY

            </span>


            <h1>

              Secure your
              <br />
              account.
              <br />

            </h1>


            <p>

              Reset your BikeVerse password
              securely and get back to
              discovering your next ride.

            </p>


            <div className="auth-benefits">


              <div>

                <span className="benefit-check">
                  <FiCheck />
                </span>

                <span>
                  Secure password recovery
                </span>

              </div>


              <div>

                <span className="benefit-check">
                  <FiCheck />
                </span>

                <span>
                  OTP verification
                </span>

              </div>


              <div>

                <span className="benefit-check">
                  <FiCheck />
                </span>

                <span>
                  Protected account access
                </span>

              </div>


            </div>

          </div>

        </section>


        {/* =================================================
            RESET CARD
        ================================================= */}

        <section className="auth-card">


          {/* HEADER */}

          <div className="auth-card-header">


            <div className="auth-icon">

              {step === "email" && (
                <FiKey />
              )}

              {step === "otp" && (
                <FiShield />
              )}

              {step === "password" && (
                <FiLock />
              )}

            </div>


            <div>

              <span className="auth-card-label">

                STEP {stepNumber} OF 3

              </span>


              <h2>

                Reset <span>Password</span>

              </h2>

            </div>

          </div>


          {/* DESCRIPTION */}

          <p className="auth-card-description">

            {step === "email" &&
              "Enter your account email to receive a verification code."}

            {step === "otp" &&
              "Verify the one-time password sent to your email."}

            {step === "password" &&
              "Create a new password for your BikeVerse account."}

          </p>


          {/* =================================================
              STEP 1
          ================================================= */}

          {step === "email" && (

            <form
              onSubmit={handleRequestOTP}
            >


              <div className="auth-field">

                <label htmlFor="reset-email">
                  Account Email
                </label>


                <div className="auth-input">

                  <FiMail />

                  <input
                    id="reset-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    autoComplete="email"
                    disabled={submitting}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                  />

                </div>

              </div>


              <button
                className="auth-btn"
                type="submit"
                disabled={submitting}
              >

                {submitting
                  ? "Sending OTP..."
                  : "Send OTP"}

                {!submitting && (
                  <FiArrowRight />
                )}

              </button>


            </form>

          )}


          {/* =================================================
              STEP 2
          ================================================= */}

          {step === "otp" && (

            <form
              onSubmit={handleVerifyOTP}
            >


              <p className="step-description">

                Enter the 6-digit OTP sent to{" "}

                <strong>
                  {email}
                </strong>

              </p>


              <div className="auth-field">

                <label htmlFor="reset-otp">
                  Verification Code
                </label>


                <div className="auth-input">

                  <FiShield />

                  <input
                    id="reset-otp"
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    maxLength="6"
                    disabled={submitting}
                    onChange={(e) =>
                      setOtp(
                        e.target.value
                          .replace(
                            /[^0-9]/g,
                            ""
                          )
                          .slice(0, 6)
                      )
                    }
                  />

                </div>

              </div>


              <div className="otp-timer">

                {otpTimer > 0

                  ? `OTP expires in ${formatTimer()}`

                  : "OTP expired"}

              </div>


              <button
                className="auth-btn"
                type="submit"
                disabled={
                  submitting ||
                  otp.length !== 6
                }
              >

                {submitting
                  ? "Verifying..."
                  : "Verify OTP"}

                {!submitting && (
                  <FiCheck />
                )}

              </button>


              <button
                type="button"
                className="resend-btn"
                onClick={handleResendOTP}
                disabled={
                  submitting ||
                  otpTimer > 240
                }
              >

                <FiRefreshCw />

                {otpTimer > 240
                  ? `Resend OTP in ${otpTimer - 240}s`
                  : "Resend OTP"}

              </button>


              <div className="auth-link">

                <button
                  type="button"
                  onClick={() =>
                    setStep("email")
                  }
                >

                  <FiArrowLeft />

                  Back to email

                </button>

              </div>


            </form>

          )}


          {/* =================================================
              STEP 3
          ================================================= */}

          {step === "password" && (

            <form
              onSubmit={handleResetPassword}
            >


              <p className="step-description">

                Create a strong new password
                for your account.

              </p>


              {/* NEW PASSWORD */}

              <div className="auth-field">

                <label htmlFor="new-password">
                  New Password
                </label>


                <div className="auth-input">

                  <FiLock />

                  <input
                    id="new-password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    placeholder="Enter new password"
                    value={newPassword}
                    autoComplete="new-password"
                    disabled={submitting}
                    onChange={(e) =>
                      setNewPassword(
                        e.target.value
                      )
                    }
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


                <small className="field-hint">

                  Minimum 6 characters

                </small>

              </div>


              {/* CONFIRM PASSWORD */}

              <div className="auth-field">

                <label htmlFor="confirm-password">
                  Confirm Password
                </label>


                <div className="auth-input">

                  <FiLock />

                  <input
                    id="confirm-password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    autoComplete="new-password"
                    disabled={submitting}
                    onChange={(e) =>
                      setConfirmPassword(
                        e.target.value
                      )
                    }
                  />

                </div>

              </div>


              <button
                className="auth-btn"
                type="submit"
                disabled={submitting}
              >

                {submitting
                  ? "Resetting..."
                  : "Reset Password"}

                {!submitting && (
                  <FiArrowRight />
                )}

              </button>


              <div className="auth-link">

                <button
                  type="button"
                  onClick={
                    handleStartOver
                  }
                >

                  <FiArrowLeft />

                  Start Over

                </button>

              </div>


            </form>

          )}


          {/* =================================================
              BACK TO LOGIN
          ================================================= */}

          <div className="auth-link">

            <span>
              Back to login?
            </span>


            <button
              type="button"
              onClick={() =>
                navigate(loginPath)
              }
            >

              Login

            </button>

          </div>


          {/* =================================================
              SECURITY NOTICE
          ================================================= */}

          <div className="security-notice">

            <FiShield />

            <span>

              Your password recovery process
              is securely protected.

            </span>

          </div>


        </section>

      </div>

    </main>
  );
}


export default ResetPassword;