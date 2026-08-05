package com.autoverse.service;

import java.util.List;

import com.autoverse.dto.OrderResponse;
import com.autoverse.entity.Order;

public interface OrderService {

    // Create a new order
    OrderResponse createOrder(Long bikeId, String email);

    // Get orders belonging to a user
    List<OrderResponse> getOrdersByUser(String email);

    // Admin - update order lifecycle status
    Order updateStatus(String orderId, String status);

    // Customer - cancel own order
    Order cancelOrder(
            String orderId,
            String email,
            String cancellationReason
    );

    // Admin - get all orders
    List<Order> getAllOrders();

    // Get single order
    OrderResponse getOrder(String orderId);
}