// ✅ FIX 1: Removed duplicate conflicting default export implementation.
// All auth calls now go through the centralized api.js instance (with token interceptor).
import api from "./api";

export const loginUser = (data) => api.post("/auth/login", data);
export const signupUser = (data) => api.post("/auth/register", data);
