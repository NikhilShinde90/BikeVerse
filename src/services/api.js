// src/services/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
});

// ✅ Add bike using same instance
export const addBike = async (bike) => {
  const res = await api.post("/bikes", bike);
  return res.data;
};

// (optional other APIs)
// export const getBikes = () => api.get("/bikes");

export default api;