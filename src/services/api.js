import axios from "axios";
import {
  getApiBaseUrl,
  getServerBaseUrl,
} from "../utils/urlHelpers";

const api = axios.create({

  baseURL: getApiBaseUrl(),

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 10000,
});

const adminApi = axios.create({

  baseURL: getServerBaseUrl(),

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 10000,
});

// Intercept requests and attach Bearer auth token if user logged in
api.interceptors.request.use((config) => {
  try {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user?.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    }
  } catch (err) {
    console.warn("Auth token interceptor notice:", err);
  }
  return config;
});

adminApi.interceptors.request.use((config) => {
  try {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user?.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    }
  } catch (err) {
    console.warn("Admin token interceptor notice:", err);
  }
  return config;
});

export const addBike = async (bike) => {

  const response =
    await api.post("/bikes", bike);

  return response.data;
};

export {
  adminApi
};

export default api;