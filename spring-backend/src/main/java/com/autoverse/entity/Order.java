package com.autoverse.entity;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.*;

@Entity
@Table(
    name = "orders",
    indexes = {
        @Index(name = "idx_order_order_id", columnList = "orderId"),
        @Index(name = "idx_order_user_email", columnList = "userEmail"),
        @Index(name = "idx_order_status", columnList = "status"),
        @Index(name = "idx_order_created_at", columnList = "createdAt")
    }
)
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ==========================================
    // ORDER INFORMATION
    // ==========================================

    @Column(nullable = false, unique = true, length = 100)
    private String orderId;

    @Column(nullable = false, length = 150)
    private String userEmail;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bike_id", nullable = false)
    @JsonIgnoreProperties({
        "hibernateLazyInitializer",
        "handler"
    })
    private Bike bike;

    @Column(nullable = false)
    private Integer quantity = 1;

    @Column(nullable = false)
    private Double amount;

    // ==========================================
    // ORDER STATUS
    // ==========================================

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private OrderStatus status = OrderStatus.PENDING;

    // ==========================================
    // PAYMENT INFORMATION
    // ==========================================

    @Column(length = 150)
    private String paymentId;

    @Column(length = 50)
    private String paymentMethod;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private PaymentStatus paymentStatus = PaymentStatus.PENDING;

    // ==========================================
    // DELIVERY INFORMATION
    // ==========================================

    @Column(length = 500)
    private String address;

    @Column(length = 500)
    private String cancellationReason;

    // ==========================================
    // USER ORDER HISTORY
    // ==========================================

    /*
     * false = order is visible in customer's My Orders page
     *
     * true = order is hidden from customer's My Orders page
     *
     * IMPORTANT:
     * The order is NOT deleted from the database.
     * Admin can still access the order.
     */
    @Column(nullable = false)
    private boolean archivedByUser = false;

    // ==========================================
    // TIMESTAMPS
    // ==========================================

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    // ==========================================
    // AUTO TIMESTAMPS
    // ==========================================

    @PrePersist
    public void onCreate() {

        LocalDateTime now = LocalDateTime.now();

        this.createdAt = now;
        this.updatedAt = now;

        if (this.quantity == null || this.quantity < 1) {
            this.quantity = 1;
        }

        if (this.status == null) {
            this.status = OrderStatus.PENDING;
        }

        if (this.paymentStatus == null) {
            this.paymentStatus = PaymentStatus.PENDING;
        }
    }

    @PreUpdate
    public void onUpdate() {

        this.updatedAt = LocalDateTime.now();
    }

    // ==========================================
    // GETTERS
    // ==========================================

    public Long getId() {
        return id;
    }

    public String getOrderId() {
        return orderId;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public Bike getBike() {
        return bike;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public Double getAmount() {
        return amount;
    }

    public OrderStatus getStatus() {
        return status;
    }

    public String getPaymentId() {
        return paymentId;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public PaymentStatus getPaymentStatus() {
        return paymentStatus;
    }

    public String getAddress() {
        return address;
    }

    public String getCancellationReason() {
        return cancellationReason;
    }

    public boolean isArchivedByUser() {
        return archivedByUser;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    // ==========================================
    // SETTERS
    // ==========================================

    public void setId(Long id) {
        this.id = id;
    }

    public void setOrderId(String orderId) {
        this.orderId = orderId;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public void setBike(Bike bike) {
        this.bike = bike;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public void setAmount(Double amount) {
        this.amount = amount;
    }

    public void setStatus(OrderStatus status) {
        this.status = status;
    }

    public void setPaymentId(String paymentId) {
        this.paymentId = paymentId;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public void setPaymentStatus(PaymentStatus paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public void setCancellationReason(String cancellationReason) {
        this.cancellationReason = cancellationReason;
    }

    public void setArchivedByUser(boolean archivedByUser) {
        this.archivedByUser = archivedByUser;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}