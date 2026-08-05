package com.autoverse.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.autoverse.dto.BikeRequest;
import com.autoverse.dto.BikeResponse;
import com.autoverse.entity.Bike;
import com.autoverse.repository.BikeRepository;

@Service
@Transactional
public class BikeServiceImpl implements BikeService {

    private static final int LOW_STOCK_LIMIT = 5;

    private final BikeRepository bikeRepository;

    public BikeServiceImpl(BikeRepository bikeRepository) {
        this.bikeRepository = bikeRepository;
    }

    // =====================================================
    // ADD BIKE
    // =====================================================

    @Override
    public BikeResponse addBike(BikeRequest request) {

        if (request == null) {
            throw new IllegalArgumentException("Bike data is required");
        }

        Bike bike = new Bike();

        bike.setName(request.getName());
        bike.setBrand(request.getBrand());
        bike.setPrice(request.getPrice());
        bike.setCategory(request.getCategory());
        bike.setImageUrl(request.getImageUrl());
        bike.setDealerName(request.getDealerName());

        bike.setComingSoon(
                request.getComingSoon() != null
                        ? request.getComingSoon()
                        : false
        );

        bike.setDescription(request.getDescription());
        bike.setSpecs(request.getSpecs());

        // =========================
        // ELECTRIC BIKE FIELDS
        // =========================

        bike.setRangeKm(request.getRangeKm());
        bike.setBatteryCapacity(request.getBatteryCapacity());
        bike.setChargingTime(request.getChargingTime());
        bike.setTopSpeed(request.getTopSpeed());

        // =========================
        // ADVENTURE BIKE FIELDS
        // =========================

        bike.setGroundClearance(request.getGroundClearance());
        bike.setFuelCapacity(request.getFuelCapacity());
        bike.setWeight(request.getWeight());

        // =========================
        // STOCK
        // =========================

        Integer stockQuantity = request.getStockQuantity();

        if (stockQuantity == null) {
            stockQuantity = 0;
        }

        if (stockQuantity < 0) {
            throw new IllegalArgumentException(
                    "Stock quantity cannot be negative"
            );
        }

        bike.setStockQuantity(stockQuantity);

        Bike savedBike = bikeRepository.save(bike);

        return mapToResponse(savedBike);
    }

    // =====================================================
    // GET ALL BIKES
    // =====================================================

    @Override
    @Transactional(readOnly = true)
    public List<BikeResponse> getAllBikes() {

        return bikeRepository
                .findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // =====================================================
    // GET BIKE BY ID
    // =====================================================

    @Override
    @Transactional(readOnly = true)
    public BikeResponse getBikeById(Long id) {

        Bike bike = findBike(id);

        return mapToResponse(bike);
    }

    // =====================================================
    // GET BIKES BY CATEGORY
    // =====================================================

    @Override
    @Transactional(readOnly = true)
    public List<BikeResponse> getBikesByCategory(String category) {

        if (category == null || category.trim().isEmpty()) {
            return getAllBikes();
        }

        return bikeRepository
                .findByCategoryContainingIgnoreCase(category.trim())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // =====================================================
    // GET BIKES BY DEALER
    // =====================================================

    @Override
    @Transactional(readOnly = true)
    public List<BikeResponse> getBikesByDealer(String dealerName) {

        if (dealerName == null || dealerName.trim().isEmpty()) {
            return List.of();
        }

        return bikeRepository
                .findByDealerName(dealerName.trim())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // =====================================================
    // UPDATE BIKE
    // =====================================================

    @Override
    public BikeResponse updateBike(
            Long id,
            BikeRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Bike data is required"
            );
        }

        Bike bike = findBike(id);

        bike.setName(request.getName());
        bike.setBrand(request.getBrand());
        bike.setPrice(request.getPrice());
        bike.setCategory(request.getCategory());
        bike.setImageUrl(request.getImageUrl());
        bike.setDealerName(request.getDealerName());

        bike.setComingSoon(
                request.getComingSoon() != null
                        ? request.getComingSoon()
                        : false
        );

        bike.setDescription(request.getDescription());
        bike.setSpecs(request.getSpecs());

        // =========================
        // ELECTRIC FIELDS
        // =========================

        bike.setRangeKm(request.getRangeKm());
        bike.setBatteryCapacity(request.getBatteryCapacity());
        bike.setChargingTime(request.getChargingTime());
        bike.setTopSpeed(request.getTopSpeed());

        // =========================
        // ADVENTURE FIELDS
        // =========================

        bike.setGroundClearance(request.getGroundClearance());
        bike.setFuelCapacity(request.getFuelCapacity());
        bike.setWeight(request.getWeight());

        // =========================
        // STOCK
        // =========================

        if (request.getStockQuantity() != null) {

            if (request.getStockQuantity() < 0) {
                throw new IllegalArgumentException(
                        "Stock quantity cannot be negative"
                );
            }

            bike.setStockQuantity(
                    request.getStockQuantity()
            );
        }

        Bike updatedBike =
                bikeRepository.save(bike);

        return mapToResponse(updatedBike);
    }

    // =====================================================
    // DELETE BIKE
    // =====================================================

    @Override
    public void deleteBike(Long id) {

        if (id == null) {
            throw new IllegalArgumentException(
                    "Bike id is required"
            );
        }

        if (!bikeRepository.existsById(id)) {
            throw new RuntimeException(
                    "Bike not found with id: " + id
            );
        }

        bikeRepository.deleteById(id);
    }

    // =====================================================
    // SET EXACT STOCK
    // =====================================================

    @Override
    public BikeResponse updateStock(
            Long bikeId,
            Integer quantity) {

        validateQuantity(quantity);

        Bike bike = findBike(bikeId);

        bike.setStockQuantity(quantity);

        Bike savedBike =
                bikeRepository.save(bike);

        return mapToResponse(savedBike);
    }

    // =====================================================
    // INCREASE STOCK
    // =====================================================

    @Override
    public BikeResponse increaseStock(
            Long bikeId,
            Integer quantity) {

        validatePositiveQuantity(quantity);

        Bike bike = findBike(bikeId);

        int currentStock =
                bike.getStockQuantity() == null
                        ? 0
                        : bike.getStockQuantity();

        bike.setStockQuantity(
                currentStock + quantity
        );

        Bike savedBike =
                bikeRepository.save(bike);

        return mapToResponse(savedBike);
    }

    // =====================================================
    // DECREASE STOCK
    // =====================================================

    @Override
    public BikeResponse decreaseStock(
            Long bikeId,
            Integer quantity) {

        validatePositiveQuantity(quantity);

        Bike bike = findBike(bikeId);

        int currentStock =
                bike.getStockQuantity() == null
                        ? 0
                        : bike.getStockQuantity();

        if (currentStock < quantity) {

            throw new IllegalArgumentException(
                    "Insufficient stock. Available stock: "
                            + currentStock
            );
        }

        bike.setStockQuantity(
                currentStock - quantity
        );

        Bike savedBike =
                bikeRepository.save(bike);

        return mapToResponse(savedBike);
    }

    // =====================================================
    // GET IN-STOCK BIKES
    // =====================================================

    @Override
    @Transactional(readOnly = true)
    public List<BikeResponse> getInStockBikes() {

        return bikeRepository
                .findByStockQuantityGreaterThan(0)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // =====================================================
    // GET LOW-STOCK BIKES
    // =====================================================

    @Override
    @Transactional(readOnly = true)
    public List<BikeResponse> getLowStockBikes() {

        return bikeRepository
                .findByStockQuantityBetween(
                        1,
                        LOW_STOCK_LIMIT
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // =====================================================
    // GET OUT-OF-STOCK BIKES
    // =====================================================

    @Override
    @Transactional(readOnly = true)
    public List<BikeResponse> getOutOfStockBikes() {

        return bikeRepository
                .findByStockQuantity(0)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // =====================================================
    // INVENTORY STATISTICS
    // =====================================================

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getInventoryStats() {

        long totalBikeModels =
                bikeRepository.count();

        Long totalStock =
                bikeRepository.getTotalStock();

        long lowStockBikes =
                bikeRepository
                        .countByStockQuantityBetween(
                                1,
                                LOW_STOCK_LIMIT
                        );

        long outOfStockBikes =
                bikeRepository
                        .countByStockQuantity(0);

        long inStockBikes =
                totalBikeModels - outOfStockBikes;

        Map<String, Object> stats =
                new LinkedHashMap<>();

        stats.put(
                "totalBikeModels",
                totalBikeModels
        );

        stats.put(
                "totalStock",
                totalStock == null
                        ? 0L
                        : totalStock
        );

        stats.put(
                "inStockBikes",
                inStockBikes
        );

        stats.put(
                "lowStockBikes",
                lowStockBikes
        );

        stats.put(
                "outOfStockBikes",
                outOfStockBikes
        );

        return stats;
    }

    // =====================================================
    // SEARCH BIKES
    // =====================================================

    @Override
    @Transactional(readOnly = true)
    public List<BikeResponse> searchBikes(
            String keyword) {

        if (keyword == null ||
                keyword.trim().isEmpty()) {

            return getAllBikes();
        }

        String search =
                keyword.trim();

        List<Bike> byName =
                bikeRepository
                        .findByNameContainingIgnoreCase(search);

        List<Bike> byBrand =
                bikeRepository
                        .findByBrandContainingIgnoreCase(search);

        Map<Long, Bike> uniqueBikes =
                new LinkedHashMap<>();

        for (Bike bike : byName) {

            uniqueBikes.put(
                    bike.getId(),
                    bike
            );
        }

        for (Bike bike : byBrand) {

            uniqueBikes.put(
                    bike.getId(),
                    bike
            );
        }

        return new ArrayList<>(
                uniqueBikes.values()
        )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // =====================================================
    // FIND BIKE HELPER
    // =====================================================

    private Bike findBike(Long id) {

        if (id == null) {
            throw new IllegalArgumentException(
                    "Bike id is required"
            );
        }

        return bikeRepository
                .findById(id)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Bike not found with id: " + id
                        )
                );
    }

    // =====================================================
    // VALIDATE STOCK
    // =====================================================

    private void validateQuantity(
            Integer quantity) {

        if (quantity == null) {

            throw new IllegalArgumentException(
                    "Stock quantity is required"
            );
        }

        if (quantity < 0) {

            throw new IllegalArgumentException(
                    "Stock quantity cannot be negative"
            );
        }
    }

    // =====================================================
    // VALIDATE POSITIVE QUANTITY
    // =====================================================

    private void validatePositiveQuantity(
            Integer quantity) {

        if (quantity == null) {

            throw new IllegalArgumentException(
                    "Quantity is required"
            );
        }

        if (quantity <= 0) {

            throw new IllegalArgumentException(
                    "Quantity must be greater than 0"
            );
        }
    }

    // =====================================================
    // ENTITY -> RESPONSE DTO
    // =====================================================

    private BikeResponse mapToResponse(
            Bike bike) {

        BikeResponse response =
                new BikeResponse();

        // =========================
        // BASIC
        // =========================

        response.setId(
                bike.getId()
        );

        response.setName(
                bike.getName()
        );

        response.setBrand(
                bike.getBrand()
        );

        response.setPrice(
                bike.getPrice()
        );

        response.setCategory(
                bike.getCategory()
        );

        response.setImageUrl(
                bike.getImageUrl()
        );

        response.setDealerName(
                bike.getDealerName()
        );

        response.setComingSoon(
                bike.getComingSoon() != null
                        ? bike.getComingSoon()
                        : false
        );

        response.setDescription(
                bike.getDescription()
        );

        response.setSpecs(
                bike.getSpecs()
        );

        // =========================
        // ELECTRIC
        // =========================

        response.setRangeKm(
                bike.getRangeKm()
        );

        response.setBatteryCapacity(
                bike.getBatteryCapacity()
        );

        response.setChargingTime(
                bike.getChargingTime()
        );

        response.setTopSpeed(
                bike.getTopSpeed()
        );

        // =========================
        // ADVENTURE
        // =========================

        response.setGroundClearance(
                bike.getGroundClearance()
        );

        response.setFuelCapacity(
                bike.getFuelCapacity()
        );

        response.setWeight(
                bike.getWeight()
        );

        // =========================
        // INVENTORY
        // =========================

        int stock =
                bike.getStockQuantity() == null
                        ? 0
                        : bike.getStockQuantity();

        response.setStockQuantity(stock);

        response.setInStock(
                stock > 0
        );

        response.setLowStock(
                stock > 0 &&
                stock <= LOW_STOCK_LIMIT
        );

        // =========================
        // STOCK STATUS
        // =========================

        if (stock == 0) {

            response.setStockStatus(
                    "OUT_OF_STOCK"
            );

        } else if (
                stock <= LOW_STOCK_LIMIT) {

            response.setStockStatus(
                    "LOW_STOCK"
            );

        } else {

            response.setStockStatus(
                    "IN_STOCK"
            );
        }

        return response;
    }
}