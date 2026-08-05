import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { requestPasswordResetOTP, verifyPasswordResetOTP, resetPasswordWithOTP } from "../services/authService";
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
  const loginPath = loginPaths[role] || loginPaths.user;

  // Step tracking: 'email', 'otp', 'password'
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);

  // OTP timer countdown
  useEffect(() => {
    let interval;
    if (otpTimer > 0) {
      interval = setInterval(() => setOtpTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [otpTimer]);

  // Step 1: Request OTP
  const handleRequestOTP = async (event) => {
    event.preventDefault();

    if (!email) {
      toast.warning("Please enter your email");
      return;
    }

    try {
      setSubmitting(true);
      const response = await requestPasswordResetOTP(email);
      toast.success(response.data?.message || "OTP generated successfully. Check the backend terminal in demo mode.");
      setStep("otp");
      setOtpTimer(300); // 5 minutes
    } catch (error) {
      const message = error.response?.data?.message;
      toast.error(message || "Cannot reach the AutoVerse backend. Start it with npm run start:full.");
    } finally {
      setSubmitting(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOTP = async (event) => {
    event.preventDefault();

    if (!otp) {
      toast.warning("Please enter the OTP");
      return;
    }

    if (otp.length !== 6) {
      toast.warning("OTP must be 6 digits");
      return;
    }

    try {
      setSubmitting(true);
      const response = await verifyPasswordResetOTP(email, otp);
      toast.success("OTP verified! Now reset your password.");
      setStep("password");
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid OTP. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (event) => {
    event.preventDefault();

    if (!newPassword || !confirmPassword) {
      toast.warning("Please enter new password");
      return;
    }

    if (newPassword.length < 6) {
      toast.warning("Password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setSubmitting(true);
      const response = await resetPasswordWithOTP(email, otp, newPassword);
      toast.success("Password reset successfully! Redirecting to login...");
      setTimeout(() => navigate(loginPath), 1500);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reset password");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      setSubmitting(true);
      await requestPasswordResetOTP(email);
      toast.success("OTP resent to your email!");
      setOtpTimer(300);
    } catch (error) {
      toast.error("Failed to resend OTP");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h2>RESET <span>PASSWORD</span></h2>
        <p className="step-indicator">Step {step === "email" ? "1" : step === "otp" ? "2" : "3"} of 3</p>

        {/* STEP 1: EMAIL */}
        {step === "email" && (
          <form onSubmit={handleRequestOTP}>
            <div className="input-group">
              <input
                type="email"
                placeholder="Enter your account email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                disabled={submitting}
              />
            </div>
            <button className="auth-btn" type="submit" disabled={submitting}>
              {submitting ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        )}

        {/* STEP 2: OTP VERIFICATION */}
        {step === "otp" && (
          <form onSubmit={handleVerifyOTP}>
            <p className="step-description">Enter the 6-digit OTP sent to <strong>{email}</strong></p>
            <div className="input-group">
              <input
                type="text"
                placeholder="Enter OTP (6 digits)"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
                maxLength="6"
                disabled={submitting}
              />
            </div>
            <p className="otp-timer">
              {otpTimer > 0 ? `OTP expires in ${Math.floor(otpTimer / 60)}:${(otpTimer % 60).toString().padStart(2, "0")}` : "OTP expired"}
            </p>
            <button className="auth-btn" type="submit" disabled={submitting || otp.length !== 6}>
              {submitting ? "Verifying..." : "Verify OTP"}
            </button>
            <button type="button" className="resend-btn" onClick={handleResendOTP} disabled={submitting || otpTimer > 240}>
              {otpTimer > 240 ? `Resend OTP in ${otpTimer - 240}s` : "Resend OTP"}
            </button>
            <div className="auth-link">
              <span onClick={() => setStep("email")} className="back-link">← Back</span>
            </div>
          </form>
        )}

        {/* STEP 3: NEW PASSWORD */}
        {step === "password" && (
          <form onSubmit={handleResetPassword}>
            <p className="step-description">Create a strong new password</p>
            <div className="input-group">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="New password (minimum 6 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                disabled={submitting}
              />
              <span className="toggle-password" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </span>
            </div>
            <div className="input-group">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                disabled={submitting}
              />
            </div>
            <button className="auth-btn" type="submit" disabled={submitting}>
              {submitting ? "Resetting..." : "Reset Password"}
            </button>
            <div className="auth-link">
              <span onClick={() => { setStep("email"); setOtp(""); setNewPassword(""); setConfirmPassword(""); }} className="back-link">← Start Over</span>
            </div>
          </form>
        )}

        <div className="auth-link">
          Back to login? <span onClick={() => navigate(loginPath)}>Click here</span>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
