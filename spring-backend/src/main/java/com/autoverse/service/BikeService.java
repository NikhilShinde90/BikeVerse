package com.autoverse.service;

import java.util.List;
import java.util.Map;

import com.autoverse.dto.BikeRequest;
import com.autoverse.dto.BikeResponse;

public interface BikeService {

    // =====================================================
    // BASIC BIKE MANAGEMENT
    // =====================================================

    BikeResponse addBike(BikeRequest request);

    List<BikeResponse> getAllBikes();

    BikeResponse getBikeById(Long id);

    List<BikeResponse> getBikesByCategory(String category);

    List<BikeResponse> getBikesByDealer(String dealerName);

    BikeResponse updateBike(Long id, BikeRequest request);

    void deleteBike(Long id);


    // =====================================================
    // INVENTORY MANAGEMENT
    // =====================================================

    /**
     * Set exact stock quantity.
     *
     * Example:
     * current stock = 10
     * quantity = 25
     * final stock = 25
     */
    BikeResponse updateStock(Long bikeId, Integer quantity);


    /**
     * Increase stock.
     *
     * Example:
     * current stock = 10
     * quantity = 5
     * final stock = 15
     */
    BikeResponse increaseStock(Long bikeId, Integer quantity);


    /**
     * Decrease stock.
     *
     * Example:
     * current stock = 10
     * quantity = 3
     * final stock = 7
     */
    BikeResponse decreaseStock(Long bikeId, Integer quantity);


    // =====================================================
    // INVENTORY LISTS
    // =====================================================

    List<BikeResponse> getInStockBikes();

    List<BikeResponse> getLowStockBikes();

    List<BikeResponse> getOutOfStockBikes();


    // =====================================================
    // INVENTORY STATISTICS
    // =====================================================

    Map<String, Object> getInventoryStats();


    // =====================================================
    // INVENTORY SEARCH
    // =====================================================

    List<BikeResponse> searchBikes(String keyword);
}