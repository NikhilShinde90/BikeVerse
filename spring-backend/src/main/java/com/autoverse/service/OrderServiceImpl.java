package com.autoverse.service;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.autoverse.dto.OrderResponse;
import com.autoverse.entity.Bike;
import com.autoverse.entity.Order;
import com.autoverse.entity.OrderStatus;
import com.autoverse.repository.BikeRepository;
import com.autoverse.repository.OrderRepository;

@Service
@Transactional
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final BikeRepository bikeRepository;

    public OrderServiceImpl(
            OrderRepository orderRepository,
            BikeRepository bikeRepository) {

        this.orderRepository = orderRepository;
        this.bikeRepository = bikeRepository;
    }

    // =========================================================
    // CREATE ORDER
    // =========================================================

    @Override
    public OrderResponse createOrder(Long bikeId, String email) {

        if (bikeId == null) {
            throw new IllegalArgumentException("Bike ID is required");
        }

        if (email == null || email.trim().isEmpty()) {
            throw new IllegalArgumentException("User email is required");
        }

        Bike bike = bikeRepository.findById(bikeId)
                .orElseThrow(() ->
                        new RuntimeException("Bike not found"));

        Order order = new Order();

        order.setOrderId(UUID.randomUUID().toString());

        order.setUserEmail(
                email.trim().toLowerCase()
        );

        order.setBike(bike);

        order.setQuantity(1);

        order.setAmount(bike.getPrice());

        order.setStatus(OrderStatus.PENDING);

        Order savedOrder =
                orderRepository.save(order);

        return mapToResponse(savedOrder);
    }

    // =========================================================
    // GET USER ORDERS
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getOrdersByUser(String email) {

        if (email == null || email.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "User email is required"
            );
        }

        List<Order> orders =
                orderRepository.findByUserEmail(
                        email.trim().toLowerCase()
                );

        return orders
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // =========================================================
    // UPDATE ORDER STATUS
    // =========================================================

    @Override
    public Order updateStatus(
            String orderId,
            String status) {

        if (orderId == null || orderId.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Order ID is required"
            );
        }

        if (status == null || status.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Order status is required"
            );
        }

        Order order =
                orderRepository.findByOrderId(orderId);

        if (order == null) {
            throw new RuntimeException(
                    "Order not found"
            );
        }

        OrderStatus newStatus;

        try {

            newStatus = OrderStatus.valueOf(
                    status.trim().toUpperCase()
            );

        } catch (IllegalArgumentException exception) {

            throw new IllegalArgumentException(
                    "Invalid order status: " + status
            );
        }

        validateStatusTransition(
                order.getStatus(),
                newStatus
        );

        order.setStatus(newStatus);

        return orderRepository.save(order);
    }

    // =========================================================
    // ADMIN - GET ALL ORDERS
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<Order> getAllOrders() {

        return orderRepository.findAll();
    }

    // =========================================================
    // GET SINGLE ORDER
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrder(String orderId) {

        if (orderId == null || orderId.trim().isEmpty()) {

            throw new IllegalArgumentException(
                    "Order ID is required"
            );
        }

        Order order =
                orderRepository.findByOrderId(orderId);

        if (order == null) {

            throw new RuntimeException(
                    "Order not found"
            );
        }

        return mapToResponse(order);
    }

 // =========================================================
 // CUSTOMER - CANCEL ORDER
 // =========================================================

 @Override
 public Order cancelOrder(
         String orderId,
         String email,
         String cancellationReason) {

     // -----------------------------------------------------
     // VALIDATE ORDER ID
     // -----------------------------------------------------

     if (orderId == null || orderId.trim().isEmpty()) {
         throw new IllegalArgumentException(
                 "Order ID is required"
         );
     }

     // -----------------------------------------------------
     // VALIDATE EMAIL
     // -----------------------------------------------------

     if (email == null || email.trim().isEmpty()) {
         throw new IllegalArgumentException(
                 "User email is required"
         );
     }

     // -----------------------------------------------------
     // VALIDATE CANCELLATION REASON
     // -----------------------------------------------------

     if (cancellationReason == null ||
             cancellationReason.trim().isEmpty()) {

         throw new IllegalArgumentException(
                 "Cancellation reason is required"
         );
     }

     String normalizedOrderId =
             orderId.trim();

     String normalizedEmail =
             email.trim().toLowerCase();

     String normalizedReason =
             cancellationReason.trim();

     // -----------------------------------------------------
     // FIND ORDER
     // -----------------------------------------------------

     Order order =
             orderRepository.findByOrderId(
                     normalizedOrderId
             );

     if (order == null) {
         throw new RuntimeException(
                 "Order not found"
         );
     }

     // -----------------------------------------------------
     // OWNERSHIP CHECK
     // -----------------------------------------------------

     if (order.getUserEmail() == null ||
             !order.getUserEmail()
                     .equalsIgnoreCase(normalizedEmail)) {

         throw new SecurityException(
                 "You are not allowed to cancel this order"
         );
     }

     // -----------------------------------------------------
     // ARCHIVED ORDER CHECK
     // -----------------------------------------------------

     if (order.isArchivedByUser()) {
         throw new IllegalStateException(
                 "Removed order cannot be cancelled"
         );
     }

     // -----------------------------------------------------
     // STATUS CHECK
     // -----------------------------------------------------

     OrderStatus currentStatus =
             order.getStatus();

     if (currentStatus == null) {
         throw new IllegalStateException(
                 "Order status is unavailable"
         );
     }

     /*
      * Customer cancellation policy:
      *
      * PENDING    -> allowed
      * CONFIRMED  -> allowed
      * PROCESSING -> allowed
      *
      * Once shipped, cancellation is blocked.
      */

     boolean canCancel =
             currentStatus == OrderStatus.PENDING
                     || currentStatus == OrderStatus.CONFIRMED
                     || currentStatus == OrderStatus.PROCESSING;

     if (!canCancel) {

         switch (currentStatus) {

             case SHIPPED ->
                     throw new IllegalStateException(
                             "Order cannot be cancelled after it has been shipped"
                     );

             case OUT_FOR_DELIVERY ->
                     throw new IllegalStateException(
                             "Order cannot be cancelled while out for delivery"
                     );

             case DELIVERED ->
                     throw new IllegalStateException(
                             "Delivered order cannot be cancelled"
                     );

             case CANCELLED ->
                     throw new IllegalStateException(
                             "Order is already cancelled"
                     );

             case REJECTED ->
                     throw new IllegalStateException(
                             "Rejected order cannot be cancelled"
                     );

             default ->
                     throw new IllegalStateException(
                             "Order cannot be cancelled"
                     );
         }
     }

     // -----------------------------------------------------
     // CANCEL ORDER
     // -----------------------------------------------------

     order.setStatus(
             OrderStatus.CANCELLED
     );

     order.setCancellationReason(
             normalizedReason
     );

     return orderRepository.save(order);
 }

 // =========================================================
 // ORDER STATUS VALIDATION
 // =========================================================

 private void validateStatusTransition(
         OrderStatus currentStatus,
         OrderStatus newStatus) {

     if (currentStatus == null) {
         return;
     }

     if (currentStatus == newStatus) {
         return;
     }

     // ---------------------------------------------------------
     // FINAL STATES CANNOT BE CHANGED
     // ---------------------------------------------------------

     if (currentStatus == OrderStatus.DELIVERED) {
         throw new IllegalStateException(
                 "Delivered order cannot be modified"
         );
     }

     if (currentStatus == OrderStatus.CANCELLED) {
         throw new IllegalStateException(
                 "Cancelled order cannot be modified"
         );
     }

     if (currentStatus == OrderStatus.REJECTED) {
         throw new IllegalStateException(
                 "Rejected order cannot be modified"
         );
     }

     // ---------------------------------------------------------
     // ORDER LIFECYCLE
     // ---------------------------------------------------------

     boolean validTransition = switch (currentStatus) {

         case PENDING ->
                 newStatus == OrderStatus.CONFIRMED
                 || newStatus == OrderStatus.CANCELLED
                 || newStatus == OrderStatus.REJECTED;

         case CONFIRMED ->
                 newStatus == OrderStatus.PROCESSING
                 || newStatus == OrderStatus.CANCELLED;

         case PROCESSING ->
                 newStatus == OrderStatus.SHIPPED
                 || newStatus == OrderStatus.CANCELLED;

         case SHIPPED ->
                 newStatus == OrderStatus.OUT_FOR_DELIVERY;

         case OUT_FOR_DELIVERY ->
                 newStatus == OrderStatus.DELIVERED;

         case DELIVERED,
              CANCELLED,
              REJECTED -> false;
     };

     if (!validTransition) {
         throw new IllegalStateException(
                 "Cannot change order status from "
                         + currentStatus
                         + " to "
                         + newStatus
         );
     }
 }

    // =========================================================
    // ENTITY -> DTO
    // =========================================================

    private OrderResponse mapToResponse(Order order) {

        OrderResponse response =
                new OrderResponse();

        response.setOrderId(
                order.getOrderId()
        );

        response.setStatus(
                order.getStatus() != null
                        ? order.getStatus().name()
                        : null
        );

        response.setAmount(
                order.getAmount()
        );

        if (order.getBike() != null) {

            response.setBikeName(
                    order.getBike().getName()
            );

            response.setImageUrl(
                    order.getBike().getImageUrl()
            );
        }

        return response;
    }
}