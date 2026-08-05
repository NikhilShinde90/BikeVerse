package com.autoverse.dto;

public class BikeResponse {

    private Long id;
    private String name;
    private String brand;
    private Double price;
    private String category;
    private String imageUrl;
    private String dealerName;
    private boolean comingSoon;

    private String description;
    private String specs;

    // =========================
    // INVENTORY
    // =========================

    private Integer stockQuantity;
    private String stockStatus;
    private boolean inStock;
    private boolean lowStock;

    // =========================
    // ELECTRIC BIKE FIELDS
    // =========================

    private Integer rangeKm;
    private String batteryCapacity;
    private String chargingTime;
    private Integer topSpeed;

    // =========================
    // ADVENTURE BIKE FIELDS
    // =========================

    private Integer groundClearance;
    private Double fuelCapacity;
    private Integer weight;

    // =========================
    // CONSTRUCTOR
    // =========================

    public BikeResponse() {
    }

    // Keep this constructor because older code may still use it
    public BikeResponse(
            Long id,
            String name,
            String brand,
            Double price,
            String category,
            String imageUrl,
            String dealerName,
            boolean comingSoon,
            String description,
            String specs) {

        this.id = id;
        this.name = name;
        this.brand = brand;
        this.price = price;
        this.category = category;
        this.imageUrl = imageUrl;
        this.dealerName = dealerName;
        this.comingSoon = comingSoon;
        this.description = description;
        this.specs = specs;
    }

    // =========================
    // GETTERS
    // =========================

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

    public String getImageUrl() {
        return imageUrl;
    }

    public String getDealerName() {
        return dealerName;
    }

    public boolean isComingSoon() {
        return comingSoon;
    }

    public String getDescription() {
        return description;
    }

    public String getSpecs() {
        return specs;
    }

    // =========================
    // INVENTORY GETTERS
    // =========================

    public Integer getStockQuantity() {
        return stockQuantity;
    }

    public String getStockStatus() {
        return stockStatus;
    }

    public boolean isInStock() {
        return inStock;
    }

    public boolean isLowStock() {
        return lowStock;
    }

    // =========================
    // ELECTRIC GETTERS
    // =========================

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

    // =========================
    // ADVENTURE GETTERS
    // =========================

    public Integer getGroundClearance() {
        return groundClearance;
    }

    public Double getFuelCapacity() {
        return fuelCapacity;
    }

    public Integer getWeight() {
        return weight;
    }

    // =========================
    // SETTERS
    // =========================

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

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public void setDealerName(String dealerName) {
        this.dealerName = dealerName;
    }

    public void setComingSoon(boolean comingSoon) {
        this.comingSoon = comingSoon;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setSpecs(String specs) {
        this.specs = specs;
    }

    // =========================
    // INVENTORY SETTERS
    // =========================

    public void setStockQuantity(Integer stockQuantity) {
        this.stockQuantity = stockQuantity;
    }

    public void setStockStatus(String stockStatus) {
        this.stockStatus = stockStatus;
    }

    public void setInStock(boolean inStock) {
        this.inStock = inStock;
    }

    public void setLowStock(boolean lowStock) {
        this.lowStock = lowStock;
    }

    // =========================
    // ELECTRIC SETTERS
    // =========================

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

    // =========================
    // ADVENTURE SETTERS
    // =========================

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