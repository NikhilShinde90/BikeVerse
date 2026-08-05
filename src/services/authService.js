import api from "./api";

export const loginUser = (data) =>
  api.post("/auth/login", data);

export const signupUser = (data) =>
  api.post("/auth/register", data);

export const requestPasswordResetOTP = (email) =>
  api.post(
    "/auth/forgot-password",
    { email }
  );

export const verifyPasswordResetOTP = (
  email,
  otp
) =>
  api.post(
    "/auth/verify-otp",
    {
      email,
      otp,
    }
  );

export const resetPasswordWithOTP = (
  email,
  otp,
  newPassword
) =>
  api.post(
    "/auth/reset-password",
    {
      email,
      otp,
      newPassword,
    }
  );