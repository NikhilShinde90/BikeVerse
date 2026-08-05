package com.autoverse.dto;

public class OrderResponse {

    private String orderId;
    private String bikeName;
    private double amount;
    private String status;
    private String imageUrl; // ✅ Added field

    // ✅ Default Constructor
    public OrderResponse() {
    }

    // ✅ Parameterized Constructor (Optional but recommended)
    public OrderResponse(String orderId, String bikeName, double amount, String status, String imageUrl) {
        this.orderId = orderId;
        this.bikeName = bikeName;
        this.amount = amount;
        this.status = status;
        this.imageUrl = imageUrl;
    }

    // ✅ Getters & Setters

    public String getOrderId() {
        return orderId;
    }

    public void setOrderId(String orderId) {
        this.orderId = orderId;
    }

    public String getBikeName() {
        return bikeName;
    }

    public void setBikeName(String bikeName) {
        this.bikeName = bikeName;
    }

    public double getAmount() {
        return amount;
    }

    public void setAmount(double amount) {
        this.amount = amount;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    // ✅ Image URL Getter & Setter
    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}