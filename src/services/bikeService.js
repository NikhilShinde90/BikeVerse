// src/services/bikeService.js

import api from "./api";

/**
 * Get ALL bikes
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
    const res = await api.get(
      `/bikes/dealer/${encodeURIComponent(dealerName)}`
    );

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
    const res = await api.delete(`/bikes/${id}`);
    return res.data;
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
 * Upload bike image
 */
export const uploadImage = async (file) => {
  try {
    const formData = new FormData();

    formData.append("file", file);

    const res = await api.post("/bikes/upload", formData);

    console.log("Image upload response:", res.data);

    return res.data.imageUrl;
  } catch (error) {
    console.error("Error uploading image:", error);
    console.error(
      "Backend response:",
      error.response?.data
    );

    throw error;
  }
};

/**
 * Set exact stock
 */
export const updateStock = async (id, quantity) => {
  try {
    const res = await api.put(
      `/bikes/${id}/stock`,
      {
        quantity: Number(quantity),
      }
    );

    return res.data;
  } catch (error) {
    console.error("Error updating stock:", error);
    throw error;
  }
};

/**
 * Increase stock
 */
export const increaseStock = async (id, quantity = 1) => {
  try {
    const res = await api.put(
      `/bikes/${id}/stock/increase`,
      {
        quantity: Number(quantity),
      }
    );

    return res.data;
  } catch (error) {
    console.error("Error increasing stock:", error);
    throw error;
  }
};

/**
 * Decrease stock
 */
export const decreaseStock = async (id, quantity = 1) => {
  try {
    const res = await api.put(
      `/bikes/${id}/stock/decrease`,
      {
        quantity: Number(quantity),
      }
    );

    return res.data;
  } catch (error) {
    console.error("Error decreasing stock:", error);
    throw error;
  }
};

/**
 * Inventory statistics
 *
 * NOTE:
 * This endpoint returns overall inventory statistics.
 * Dealer dashboard calculates dealer-specific statistics
 * from getDealerBikes().
 */
export const getInventoryStats = async () => {
  try {
    const res = await api.get("/bikes/inventory/stats");
    return res.data;
  } catch (error) {
    console.error(
      "Error fetching inventory stats:",
      error
    );

    throw error;
  }
};