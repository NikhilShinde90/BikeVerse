package com.autoverse.dto;

public class BikeRequest {

    private String name;
    private String brand;
    private Double price;
    private String category;
    private String imageUrl;
    private String dealerName;
    private Boolean comingSoon;

    private String description;
    private String specs;

    // Inventory
    private Integer stockQuantity;

    // Electric bike fields
    private Integer rangeKm;
    private String batteryCapacity;
    private String chargingTime;
    private Integer topSpeed;

    // Adventure bike fields
    private Integer groundClearance;
    private Double fuelCapacity;
    private Integer weight;

    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public BikeRequest() {
    }

    // =====================================================
    // GETTERS
    // =====================================================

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

    public String getImageUrl() {
        return imageUrl;
    }

    public String getDealerName() {
        return dealerName;
    }

    public Boolean getComingSoon() {
        return comingSoon;
    }

    public String getDescription() {
        return description;
    }

    public String getSpecs() {
        return specs;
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

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public void setDealerName(String dealerName) {
        this.dealerName = dealerName;
    }

    public void setComingSoon(Boolean comingSoon) {
        this.comingSoon = comingSoon;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setSpecs(String specs) {
        this.specs = specs;
    }

    public void setStockQuantity(Integer stockQuantity) {
        this.stockQuantity = stockQuantity;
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
}