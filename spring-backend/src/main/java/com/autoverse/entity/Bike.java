package com.autoverse.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "bike")
public class Bike {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String name;

    @NotBlank
    @Column(nullable = false)
    private String brand;

    @NotNull
    @PositiveOrZero
    @Column(nullable = false)
    private Double price;

    @NotBlank
    @Column(nullable = false)
    private String category;

    @NotBlank
    @Column(nullable = false)
    private String dealerName;

    @Size(max = 2000)
    @Column(columnDefinition = "TEXT")
    private String description;

    @Size(max = 2000)
    @Column(columnDefinition = "TEXT")
    private String specs;

    @NotBlank
    @Column(name = "image_url", nullable = false)
    private String imageUrl;

    @Column(name = "is_coming_soon")
    private Boolean comingSoon = false;

    // =====================================================
    // INVENTORY
    // =====================================================

    @NotNull
    @Min(0)
    @Column(name = "stock_quantity", nullable = false)
    private Integer stockQuantity = 0;

    // =====================================================
    // ELECTRIC BIKE FIELDS
    // =====================================================

    @Column(name = "range_km")
    private Integer rangeKm;

    @Column(name = "battery_capacity")
    private String batteryCapacity;

    @Column(name = "charging_time")
    private String chargingTime;

    @Column(name = "top_speed")
    private Integer topSpeed;

    // =====================================================
    // ADVENTURE BIKE FIELDS
    // =====================================================

    @Column(name = "ground_clearance")
    private Integer groundClearance;

    @Column(name = "fuel_capacity")
    private Double fuelCapacity;

    @Column(name = "weight")
    private Integer weight;

    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public Bike() {
    }

    // =====================================================
    // GETTERS
    // =====================================================

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getBrand() {
        return brand;
    }

    public Double getPrice() {
        return price;
    }

    public String getCategory() {
        return category;
    }

    public String getDealerName() {
        return dealerName;
    }

    public String getDescription() {
        return description;
    }

    public String getSpecs() {
        return specs;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public Boolean getComingSoon() {
        return comingSoon;
    }

    public Integer getStockQuantity() {
        return stockQuantity;
    }

    public Integer getRangeKm() {
        return rangeKm;
    }

    public String getBatteryCapacity() {
        return batteryCapacity;
    }

    public String getChargingTime() {
        return chargingTime;
    }

    public Integer getTopSpeed() {
        return topSpeed;
    }

    public Integer getGroundClearance() {
        return groundClearance;
    }

    public Double getFuelCapacity() {
        return fuelCapacity;
    }

    public Integer getWeight() {
        return weight;
    }

    // =====================================================
    // SETTERS
    // =====================================================

    public void setId(Long id) {
        this.id = id;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public void setDealerName(String dealerName) {
        this.dealerName = dealerName;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setSpecs(String specs) {
        this.specs = specs;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public void setComingSoon(Boolean comingSoon) {
        this.comingSoon = comingSoon;
    }

    public void setStockQuantity(Integer stockQuantity) {
        this.stockQuantity =
                stockQuantity == null
                        ? 0
                        : Math.max(stockQuantity, 0);
    }

    public void setRangeKm(Integer rangeKm) {
        this.rangeKm = rangeKm;
    }

    public void setBatteryCapacity(String batteryCapacity) {
        this.batteryCapacity = batteryCapacity;
    }

    public void setChargingTime(String chargingTime) {
        this.chargingTime = chargingTime;
    }

    public void setTopSpeed(Integer topSpeed) {
        this.topSpeed = topSpeed;
    }

    public void setGroundClearance(Integer groundClearance) {
        this.groundClearance = groundClearance;
    }

    public void setFuelCapacity(Double fuelCapacity) {
        this.fuelCapacity = fuelCapacity;
    }

    public void setWeight(Integer weight) {
        this.weight = weight;
    }

    // =====================================================
    // INVENTORY HELPER METHODS
    // =====================================================

    @Transient
    public boolean isInStock() {
        return stockQuantity != null
                && stockQuantity > 0;
    }

    @Transient
    public boolean isLowStock() {
        return stockQuantity != null
                && stockQuantity > 0
                && stockQuantity <= 5;
    }

    @Transient
    public String getStockStatus() {

        if (stockQuantity == null ||
                stockQuantity <= 0) {

            return "OUT_OF_STOCK";
        }

        if (stockQuantity <= 5) {
            return "LOW_STOCK";
        }

        return "IN_STOCK";
    }
}