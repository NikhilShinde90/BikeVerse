import axios from "axios";

// ======================================================
// BACKEND URL
// ======================================================
//
// Local development:
//   http://localhost:8081
//
// Vercel production:
//   VITE_API_BASE_URL=https://bikeverse-backend.onrender.com
//
// ======================================================

const SERVER_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8081";

const API_BASE_URL = `${SERVER_BASE_URL}/api`;

console.log("Backend Server:", SERVER_BASE_URL);
console.log("API Base URL:", API_BASE_URL);

// ======================================================
// NORMAL API
// ======================================================

const api = axios.create({
  baseURL: API_BASE_URL,

  headers: {
    "Content-Type": "application/json",
  },

  // Render free service may need time to wake up.
  timeout: 120000,
});

// ======================================================
// ADMIN API
// ======================================================

const adminApi = axios.create({
  baseURL: SERVER_BASE_URL,

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 120000,
});

// ======================================================
// AUTH TOKEN HELPER
// ======================================================

const attachAuthToken = (config) => {
  try {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      const user = JSON.parse(storedUser);

      if (user?.token) {
        config.headers.Authorization =
          `Bearer ${user.token}`;
      }
    }
  } catch (err) {
    console.warn(
      "Auth token interceptor notice:",
      err
    );
  }

  return config;
};

// ======================================================
// REQUEST INTERCEPTORS
// ======================================================

api.interceptors.request.use(
  attachAuthToken,
  (error) => Promise.reject(error)
);

adminApi.interceptors.request.use(
  attachAuthToken,
  (error) => Promise.reject(error)
);

// ======================================================
// ADD BIKE
// ======================================================

export const addBike = async (bike) => {
  const response = await api.post(
    "/bikes",
    bike
  );

  return response.data;
};

// ======================================================
// EXPORTS
// ======================================================

export {
  adminApi
};

export default api;