package com.autoverse.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.autoverse.dto.OrderResponse;
import com.autoverse.entity.Bike;
import com.autoverse.entity.Order;
import com.autoverse.entity.OrderStatus;
import com.autoverse.entity.PaymentStatus;
import com.autoverse.repository.BikeRepository;
import com.autoverse.repository.OrderRepository;
import com.autoverse.service.OrderService;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:5173")
public class OrderController {

    private final OrderService orderService;
    private final OrderRepository orderRepository;
    private final BikeRepository bikeRepository;

    public OrderController(
            OrderService orderService,
            OrderRepository orderRepository,
            BikeRepository bikeRepository) {

        this.orderService = orderService;
        this.orderRepository = orderRepository;
        this.bikeRepository = bikeRepository;
    }

    // =========================================================
    // ADMIN - GET ALL ORDERS
    // =========================================================

    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders() {

        List<Order> orders =
                orderService.getAllOrders();

        return ResponseEntity.ok(orders);
    }

    // =========================================================
    // ADMIN - TOTAL ORDER COUNT
    // =========================================================

    @GetMapping("/count")
    public ResponseEntity<Long> getOrderCount() {

        return ResponseEntity.ok(
                orderRepository.count()
        );
    }

    // =========================================================
    // USER - GET VISIBLE ORDERS BY EMAIL
    //
    // GET:
    // /api/orders/user?email=user@gmail.com
    //
    // Archived orders are NOT returned here.
    // They still remain in the database and Admin Dashboard.
    // =========================================================

    @GetMapping("/user")
    public ResponseEntity<?> getOrdersByUser(
            @RequestParam(required = false) String email) {

        try {

            if (email == null || email.trim().isEmpty()) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "User email is required"
                                )
                        );
            }

            String normalizedEmail =
                    email.trim().toLowerCase();

            List<Order> orders =
                    orderRepository
                            .findByUserEmailAndArchivedByUserFalse(
                                    normalizedEmail
                            );

            return ResponseEntity.ok(orders);

        } catch (Exception exception) {

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(
                            Map.of(
                                    "message",
                                    exception.getMessage() != null
                                            ? exception.getMessage()
                                            : "Unable to load orders"
                            )
                    );
        }
    }

    // =========================================================
    // USER - ARCHIVE / REMOVE ORDER FROM MY ORDERS
    //
    // PUT:
    // /api/orders/{orderId}/archive?email=user@gmail.com
    //
    // This does NOT delete the order.
    //
    // Allowed:
    // DELIVERED
    // CANCELLED
    // REJECTED
    //
    // Blocked:
    // PENDING
    // CONFIRMED
    // PROCESSING
    // SHIPPED
    // OUT_FOR_DELIVERY
    // =========================================================

    @PutMapping("/{orderId}/archive")
    public ResponseEntity<?> archiveOrderForUser(
            @PathVariable String orderId,
            @RequestParam(required = false) String email) {

        try {

            // -------------------------------------------------
            // VALIDATE ORDER ID
            // -------------------------------------------------

            if (orderId == null || orderId.trim().isEmpty()) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "Order ID is required"
                                )
                        );
            }

            // -------------------------------------------------
            // VALIDATE EMAIL
            // -------------------------------------------------

            if (email == null || email.trim().isEmpty()) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "User email is required"
                                )
                        );
            }

            String normalizedOrderId =
                    orderId.trim();

            String normalizedEmail =
                    email.trim().toLowerCase();

            // -------------------------------------------------
            // FIND ORDER
            // -------------------------------------------------

            Order order =
                    orderRepository.findByOrderId(
                            normalizedOrderId
                    );

            if (order == null) {

                return ResponseEntity
                        .status(HttpStatus.NOT_FOUND)
                        .body(
                                Map.of(
                                        "message",
                                        "Order not found"
                                )
                        );
            }

            // -------------------------------------------------
            // SECURITY / OWNERSHIP CHECK
            //
            // The customer may archive only their own order.
            // -------------------------------------------------

            if (order.getUserEmail() == null ||
                    !order.getUserEmail()
                            .equalsIgnoreCase(normalizedEmail)) {

                return ResponseEntity
                        .status(HttpStatus.FORBIDDEN)
                        .body(
                                Map.of(
                                        "message",
                                        "You are not allowed to remove this order"
                                )
                        );
            }

            // -------------------------------------------------
            // ALREADY ARCHIVED
            // -------------------------------------------------

            if (order.isArchivedByUser()) {

                return ResponseEntity.ok(
                        Map.of(
                                "message",
                                "Order is already removed from My Orders",
                                "orderId",
                                order.getOrderId()
                        )
                );
            }

            // -------------------------------------------------
            // STATUS VALIDATION
            // -------------------------------------------------

            OrderStatus status =
                    order.getStatus();

            if (status == null) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "Order status is unavailable"
                                )
                        );
            }

            boolean canArchive =
                    status == OrderStatus.DELIVERED
                            || status == OrderStatus.CANCELLED
                            || status == OrderStatus.REJECTED;

            if (!canArchive) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "Only delivered, cancelled or rejected orders can be removed from My Orders"
                                )
                        );
            }

            // -------------------------------------------------
            // ARCHIVE
            //
            // Do NOT delete from database.
            // -------------------------------------------------

            order.setArchivedByUser(true);

            Order savedOrder =
                    orderRepository.save(order);

            // -------------------------------------------------
            // RESPONSE
            // -------------------------------------------------

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Order removed from My Orders successfully",
                            "orderId",
                            savedOrder.getOrderId(),
                            "archived",
                            savedOrder.isArchivedByUser()
                    )
            );

        } catch (Exception exception) {

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(
                            Map.of(
                                    "message",
                                    exception.getMessage() != null
                                            ? exception.getMessage()
                                            : "Unable to remove order from My Orders"
                            )
                    );
        }
    }

    // =========================================================
    // GET SINGLE ORDER
    //
    // GET:
    // /api/orders/{orderId}
    // =========================================================

    @GetMapping("/{orderId}")
    public ResponseEntity<?> getOrder(
            @PathVariable String orderId) {

        try {

            if (orderId == null ||
                    orderId.trim().isEmpty()) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "Order ID is required"
                                )
                        );
            }

            OrderResponse order =
                    orderService.getOrder(
                            orderId.trim()
                    );

            return ResponseEntity.ok(order);

        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    exception.getMessage()
                            )
                    );

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(
                            Map.of(
                                    "message",
                                    exception.getMessage()
                            )
                    );
        }
    }

    // =========================================================
    // CREATE NORMAL / PENDING ORDER
    //
    // POST:
    // /api/orders/create?bikeId=1&email=user@gmail.com
    // =========================================================

    @PostMapping("/create")
    public ResponseEntity<?> createOrder(
            @RequestParam Long bikeId,
            @RequestParam String email) {

        try {

            OrderResponse response =
                    orderService.createOrder(
                            bikeId,
                            email
                    );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(response);

        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    exception.getMessage()
                            )
                    );

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    exception.getMessage()
                            )
                    );
        }
    }

    // =========================================================
    // CREATE ORDER AFTER SUCCESSFUL CASHFREE PAYMENT
    //
    // POST:
    // /api/orders/create-after-payment
    //
    // PaymentStatus = PAID
    // OrderStatus   = CONFIRMED
    // =========================================================

    @PostMapping("/create-after-payment")
    public ResponseEntity<?> createOrderAfterPayment(
            @RequestBody Map<String, Object> data) {

        try {

            Object orderIdObject =
                    data.get("orderId");

            Object emailObject =
                    data.get("email");

            Object bikeIdObject =
                    data.get("bikeId");

            Object addressObject =
                    data.get("address");

            // -------------------------------------------------
            // REQUIRED FIELD VALIDATION
            // -------------------------------------------------

            if (orderIdObject == null ||
                    emailObject == null ||
                    bikeIdObject == null) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "orderId, email and bikeId are required"
                                )
                        );
            }

            // -------------------------------------------------
            // NORMALIZE VALUES
            // -------------------------------------------------

            String orderId =
                    orderIdObject
                            .toString()
                            .trim();

            String email =
                    emailObject
                            .toString()
                            .trim()
                            .toLowerCase();

            String bikeIdString =
                    bikeIdObject
                            .toString()
                            .trim();

            String address =
                    addressObject != null
                            ? addressObject
                                    .toString()
                                    .trim()
                            : "";

            // -------------------------------------------------
            // VALIDATE VALUES
            // -------------------------------------------------

            if (orderId.isEmpty()) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "Order ID is required"
                                )
                        );
            }

            if (email.isEmpty()) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "User email is required"
                                )
                        );
            }

            if (bikeIdString.isEmpty()) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "Bike ID is required"
                                )
                        );
            }

            // -------------------------------------------------
            // PREVENT DUPLICATE ORDER
            // -------------------------------------------------

            Order existingOrder =
                    orderRepository.findByOrderId(
                            orderId
                    );

            if (existingOrder != null) {

                return ResponseEntity.ok(
                        Map.of(
                                "message",
                                "Order already exists",
                                "orderId",
                                existingOrder.getOrderId(),
                                "status",
                                existingOrder.getStatus() != null
                                        ? existingOrder
                                                .getStatus()
                                                .name()
                                        : "UNKNOWN",
                                "paymentStatus",
                                existingOrder.getPaymentStatus() != null
                                        ? existingOrder
                                                .getPaymentStatus()
                                                .name()
                                        : "UNKNOWN"
                        )
                );
            }

            // -------------------------------------------------
            // PARSE BIKE ID
            // -------------------------------------------------

            Long bikeId;

            try {

                bikeId =
                        Long.parseLong(
                                bikeIdString
                        );

            } catch (NumberFormatException exception) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "Invalid bike ID"
                                )
                        );
            }

            // -------------------------------------------------
            // FIND BIKE
            // -------------------------------------------------

            Bike bike =
                    bikeRepository
                            .findById(bikeId)
                            .orElseThrow(
                                    () ->
                                            new RuntimeException(
                                                    "Bike not found"
                                            )
                            );

            // -------------------------------------------------
            // QUANTITY
            // -------------------------------------------------

            int quantity = 1;

            Object quantityObject =
                    data.get("quantity");

            if (quantityObject != null) {

                try {

                    quantity =
                            Integer.parseInt(
                                    quantityObject
                                            .toString()
                                            .trim()
                            );

                } catch (NumberFormatException exception) {

                    return ResponseEntity
                            .badRequest()
                            .body(
                                    Map.of(
                                            "message",
                                            "Invalid quantity"
                                    )
                            );
                }
            }

            if (quantity < 1) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "Quantity must be at least 1"
                                )
                        );
            }

            // -------------------------------------------------
            // CREATE ORDER
            // -------------------------------------------------

            Order order = new Order();

            order.setOrderId(orderId);
            order.setUserEmail(email);
            order.setBike(bike);
            order.setQuantity(quantity);

            order.setAmount(
                    bike.getPrice() * quantity
            );

            order.setAddress(address);

            /*
             * New orders should always be visible to the
             * customer initially.
             */
            order.setArchivedByUser(false);

            // -------------------------------------------------
            // PAYMENT STATUS
            // -------------------------------------------------

            order.setPaymentStatus(
                    PaymentStatus.PAID
            );

            // -------------------------------------------------
            // ORDER STATUS
            // -------------------------------------------------

            order.setStatus(
                    OrderStatus.CONFIRMED
            );

            // -------------------------------------------------
            // OPTIONAL PAYMENT ID
            // -------------------------------------------------

            Object paymentIdObject =
                    data.get("paymentId");

            if (paymentIdObject != null) {

                String paymentId =
                        paymentIdObject
                                .toString()
                                .trim();

                if (!paymentId.isEmpty()) {

                    order.setPaymentId(
                            paymentId
                    );
                }
            }

            // -------------------------------------------------
            // OPTIONAL PAYMENT METHOD
            // -------------------------------------------------

            Object paymentMethodObject =
                    data.get("paymentMethod");

            if (paymentMethodObject != null) {

                String paymentMethod =
                        paymentMethodObject
                                .toString()
                                .trim();

                if (!paymentMethod.isEmpty()) {

                    order.setPaymentMethod(
                            paymentMethod
                    );
                }
            }

            // -------------------------------------------------
            // SAVE ORDER
            // -------------------------------------------------

            Order savedOrder =
                    orderRepository.save(order);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(
                            Map.of(
                                    "message",
                                    "Order saved successfully",
                                    "orderId",
                                    savedOrder.getOrderId(),
                                    "status",
                                    savedOrder
                                            .getStatus()
                                            .name(),
                                    "paymentStatus",
                                    savedOrder
                                            .getPaymentStatus()
                                            .name()
                            )
                    );

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(
                            Map.of(
                                    "message",
                                    exception.getMessage() != null
                                            ? exception.getMessage()
                                            : "Unable to create order"
                            )
                    );

        } catch (Exception exception) {

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(
                            Map.of(
                                    "message",
                                    "Unable to create order"
                            )
                    );
        }
    }

    // =========================================================
    // ADMIN - UPDATE ORDER STATUS
    // =========================================================

    @PutMapping("/{orderId}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable String orderId,
            @RequestParam(required = false) String status) {

        try {

            if (orderId == null ||
                    orderId.trim().isEmpty()) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "Order ID is required"
                                )
                        );
            }

            if (status == null ||
                    status.trim().isEmpty()) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                Map.of(
                                        "message",
                                        "Order status is required"
                                )
                        );
            }

            Order updatedOrder =
                    orderService.updateStatus(
                            orderId.trim(),
                            status.trim()
                    );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Order status updated successfully",
                            "orderId",
                            updatedOrder.getOrderId(),
                            "status",
                            updatedOrder
                                    .getStatus()
                                    .name(),
                            "paymentStatus",
                            updatedOrder.getPaymentStatus() != null
                                    ? updatedOrder
                                            .getPaymentStatus()
                                            .name()
                                    : "UNKNOWN"
                    )
            );

        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    exception.getMessage()
                            )
                    );

        } catch (IllegalStateException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "message",
                                    exception.getMessage()
                            )
                    );

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(
                            Map.of(
                                    "message",
                                    exception.getMessage()
                            )
                    );
        }
    }
    
 // =========================================================
 // CUSTOMER - CANCEL ORDER
 //
 // PUT:
 // /api/orders/{orderId}/cancel
 //
 // BODY:
 // {
//      "email": "user@gmail.com",
//      "reason": "Changed my mind"
 // }
 // =========================================================

 @PutMapping("/{orderId}/cancel")
 public ResponseEntity<?> cancelOrder(
         @PathVariable String orderId,
         @RequestBody Map<String, Object> data) {

     try {

         // -------------------------------------------------
         // VALIDATE REQUEST BODY
         // -------------------------------------------------

         if (data == null) {

             return ResponseEntity
                     .badRequest()
                     .body(
                             Map.of(
                                     "message",
                                     "Request body is required"
                             )
                     );
         }

         // -------------------------------------------------
         // GET EMAIL
         // -------------------------------------------------

         Object emailObject =
                 data.get("email");

         if (emailObject == null ||
                 emailObject.toString().trim().isEmpty()) {

             return ResponseEntity
                     .badRequest()
                     .body(
                             Map.of(
                                     "message",
                                     "User email is required"
                             )
                     );
         }

         // -------------------------------------------------
         // GET REASON
         // -------------------------------------------------

         Object reasonObject =
                 data.get("reason");

         if (reasonObject == null ||
                 reasonObject.toString().trim().isEmpty()) {

             return ResponseEntity
                     .badRequest()
                     .body(
                             Map.of(
                                     "message",
                                     "Cancellation reason is required"
                             )
                     );
         }

         String email =
                 emailObject
                         .toString()
                         .trim()
                         .toLowerCase();

         String reason =
                 reasonObject
                         .toString()
                         .trim();

         // -------------------------------------------------
         // CANCEL ORDER
         // -------------------------------------------------

         Order cancelledOrder =
                 orderService.cancelOrder(
                         orderId,
                         email,
                         reason
                 );

         // -------------------------------------------------
         // RESPONSE
         // -------------------------------------------------

         return ResponseEntity.ok(
                 Map.of(
                         "message",
                         "Order cancelled successfully",
                         "orderId",
                         cancelledOrder.getOrderId(),
                         "status",
                         cancelledOrder
                                 .getStatus()
                                 .name(),
                         "paymentStatus",
                         cancelledOrder.getPaymentStatus() != null
                                 ? cancelledOrder
                                     .getPaymentStatus()
                                     .name()
                                 : "UNKNOWN",
                         "cancellationReason",
                         cancelledOrder.getCancellationReason()
                 )
         );

     } catch (IllegalArgumentException exception) {

         return ResponseEntity
                 .badRequest()
                 .body(
                         Map.of(
                                 "message",
                                 exception.getMessage()
                         )
                 );

     } catch (SecurityException exception) {

         return ResponseEntity
                 .status(HttpStatus.FORBIDDEN)
                 .body(
                         Map.of(
                                 "message",
                                 exception.getMessage()
                         )
                 );

     } catch (IllegalStateException exception) {

         return ResponseEntity
                 .badRequest()
                 .body(
                         Map.of(
                                 "message",
                                 exception.getMessage()
                         )
                 );

     } catch (RuntimeException exception) {

         return ResponseEntity
                 .status(HttpStatus.NOT_FOUND)
                 .body(
                         Map.of(
                                 "message",
                                 exception.getMessage()
                         )
                 );
     }
 }

    // =========================================================
    // ADMIN - HARD DELETE ORDER
    //
    // DELETE:
    // /api/orders/{id}
    //
    // Admin only.
    // This physically removes the order from the database.
    // =========================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOrder(
            @PathVariable Long id) {

        try {

            if (!orderRepository.existsById(id)) {

                return ResponseEntity
                        .status(HttpStatus.NOT_FOUND)
                        .body(
                                Map.of(
                                        "message",
                                        "Order not found"
                                )
                        );
            }

            orderRepository.deleteById(id);

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Order deleted successfully"
                    )
            );

        } catch (Exception exception) {

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(
                            Map.of(
                                    "message",
                                    exception.getMessage() != null
                                            ? exception.getMessage()
                                            : "Unable to delete order"
                            )
                    );
        }
    }
}