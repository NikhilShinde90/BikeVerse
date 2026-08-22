import axios from "axios";

// ======================================================
// BACKEND URL
// ======================================================

const LOCAL_BACKEND_URL = "http://localhost:8081";

const PRODUCTION_BACKEND_URL =
  "https://bikeverse-backend.onrender.com";

const SERVER_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD
    ? PRODUCTION_BACKEND_URL
    : LOCAL_BACKEND_URL);

const API_BASE_URL = `${SERVER_BASE_URL}/api`;

console.log("=================================");
console.log("BikeVerse API Configuration");
console.log("Environment:", import.meta.env.MODE);
console.log("Production:", import.meta.env.PROD);
console.log("Backend Server:", SERVER_BASE_URL);
console.log("API Base URL:", API_BASE_URL);
console.log("=================================");

// ======================================================
// NORMAL API
// ======================================================

const api = axios.create({
  baseURL: API_BASE_URL,

  headers: {
    "Content-Type": "application/json",
  },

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
        config.headers = config.headers || {};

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
  adminApi,
};

export default api;