// src/services/bikeService.js

import api from "./api";

/**
 * Get ALL bikes (Home / Welcome / User)
 */
export const getAllBikes = async () => {
  try {
    const res = await api.get("/bikes");
    return res.data;
  } catch (error) {
    console.error("Error fetching all bikes:", error);
    throw error;
  }
};

/**
 * Get bikes by dealer
 */
export const getDealerBikes = async (dealerName) => {
  try {
    const res = await api.get(`/bikes/dealer/${dealerName}`);
    return res.data;
  } catch (error) {
    console.error("Error fetching dealer bikes:", error);
    throw error;
  }
};

/**
 * Add new bike
 */
export const addBike = async (bikeData) => {
  try {
    const res = await api.post("/bikes", bikeData);
    return res.data;
  } catch (error) {
    console.error("Error adding bike:", error);
    throw error;
  }
};

/**
 * Delete bike
 */
export const deleteBike = async (id) => {
  try {
    await api.delete(`/bikes/${id}`);
  } catch (error) {
    console.error("Error deleting bike:", error);
    throw error;
  }
};

/**
 * Update bike
 */
export const updateBike = async (id, bikeData) => {
  try {
    const res = await api.put(`/bikes/${id}`, bikeData);
    return res.data;
  } catch (error) {
    console.error("Error updating bike:", error);
    throw error;
  }
};

/**
 * Upload image
 */
export const uploadImage = async (file) => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await api.post("/bikes/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return res.data;
  } catch (error) {
    console.error("Error uploading image:", error);
    throw error;
  }
};