package com.autoverse.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class CartRequest {

    @NotNull(message = "User ID is required")
    private Long userId;

    @NotNull(message = "Bike ID is required")
    private Long bikeId;

    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity;

    public CartRequest() {
    }

    public Long getUserId() {
        return userId;
    }

    public Long getBikeId() {
        return bikeId;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public void setBikeId(Long bikeId) {
        this.bikeId = bikeId;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }
}