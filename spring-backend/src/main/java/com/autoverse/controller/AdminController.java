package com.autoverse.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.autoverse.dto.AdminLoginRequest;
import com.autoverse.dto.AdminLoginResponse;
import com.autoverse.dto.BikeResponse;
import com.autoverse.dto.StatusUpdateRequest;
import com.autoverse.entity.Bike;
import com.autoverse.entity.Order;
import com.autoverse.entity.User;
import com.autoverse.repository.BikeRepository;
import com.autoverse.repository.OrderRepository;
import com.autoverse.repository.UserRepository;
import com.autoverse.service.AdminService;
import com.autoverse.service.BikeService;
import com.autoverse.entity.OrderStatus;

@RestController
@RequestMapping("/admin")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminController {

    private final AdminService adminService;
    private final BikeService bikeService;

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final BikeRepository bikeRepository;

    public AdminController(
            AdminService adminService,
            BikeService bikeService,
            UserRepository userRepository,
            OrderRepository orderRepository,
            BikeRepository bikeRepository) {

        this.adminService = adminService;
        this.bikeService = bikeService;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.bikeRepository = bikeRepository;
    }

    // =====================================================
    // ADMIN LOGIN
    // =====================================================

    @PostMapping("/login")
    public ResponseEntity<AdminLoginResponse> login(
            @RequestBody AdminLoginRequest request) {

        return ResponseEntity.ok(
                adminService.login(request)
        );
    }

    // =====================================================
    // DASHBOARD COUNTS
    // =====================================================

    @GetMapping("/users/count")
    public ResponseEntity<Long> getUserCount() {

        return ResponseEntity.ok(
                userRepository.count()
        );
    }

    @GetMapping("/orders/count")
    public ResponseEntity<Long> getOrderCount() {

        return ResponseEntity.ok(
                orderRepository.count()
        );
    }

    @GetMapping("/bikes/count")
    public ResponseEntity<Long> getBikeCount() {

        return ResponseEntity.ok(
                bikeRepository.count()
        );
    }

    // =====================================================
    // USERS
    // =====================================================

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {

        return ResponseEntity.ok(
                userRepository.findAll()
        );
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(
            @PathVariable Long id) {

        if (!userRepository.existsById(id)) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "User not found"
                    );
        }

        userRepository.deleteById(id);

        return ResponseEntity.ok(
                "User deleted successfully"
        );
    }

    // =====================================================
    // DEALERS
    // =====================================================

    @GetMapping("/dealers")
    public ResponseEntity<List<User>> getAllDealers() {

        List<User> dealers =
                userRepository
                        .findAll()
                        .stream()
                        .filter(user ->
                                user.getRole() != null &&
                                "DEALER".equalsIgnoreCase(
                                        user.getRole().toString()
                                )
                        )
                        .toList();

        return ResponseEntity.ok(dealers);
    }

    @PutMapping("/dealers/{id}")
    public ResponseEntity<?> updateDealer(
            @PathVariable Long id,
            @RequestBody User updatedUser) {

        User existingUser =
                userRepository
                        .findById(id)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Dealer not found"
                                )
                        );

        if (updatedUser.getName() != null) {

            existingUser.setName(
                    updatedUser.getName()
            );
        }

        if (updatedUser.getEmail() != null) {

            existingUser.setEmail(
                    updatedUser.getEmail()
            );
        }

        User savedUser =
                userRepository.save(
                        existingUser
                );

        return ResponseEntity.ok(
                savedUser
        );
    }

    @DeleteMapping("/dealers/{id}")
    public ResponseEntity<?> deleteDealer(
            @PathVariable Long id) {

        if (!userRepository.existsById(id)) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "Dealer not found"
                    );
        }

        userRepository.deleteById(id);

        return ResponseEntity.ok(
                "Dealer deleted successfully"
        );
    }

    // =====================================================
    // ORDERS
    // =====================================================

    @GetMapping("/orders")
    public ResponseEntity<List<Order>> getAllOrders() {

        return ResponseEntity.ok(
                orderRepository.findAll()
        );
    }

    // =====================================================
    // UPDATE ORDER STATUS
    // =====================================================

    @PutMapping("/orders/{id}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable Long id,
            @RequestBody StatusUpdateRequest request) {

        if (request == null ||
                request.getStatus() == null ||
                request.getStatus().trim().isEmpty()) {

            return ResponseEntity
                    .badRequest()
                    .body("Status is required");
        }

        try {

            // Convert frontend String -> OrderStatus enum
            OrderStatus status = OrderStatus.valueOf(
                    request.getStatus()
                            .trim()
                            .toUpperCase()
            );

            Order order = orderRepository
                    .findById(id)
                    .orElseThrow(
                            () -> new RuntimeException(
                                    "Order not found"
                            )
                    );

            order.setStatus(status);

            Order savedOrder =
                    orderRepository.save(order);

            return ResponseEntity.ok(savedOrder);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body("Invalid order status");

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }
    // =====================================================
    // DELETE ORDER
    // =====================================================

    @DeleteMapping("/orders/{id}")
    public ResponseEntity<?> deleteOrder(
            @PathVariable Long id) {

        if (!orderRepository.existsById(id)) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "Order not found"
                    );
        }

        orderRepository.deleteById(id);

        return ResponseEntity.ok(
                "Order deleted successfully"
        );
    }

    // =====================================================
    // BIKES
    // =====================================================

    @GetMapping("/bikes")
    public ResponseEntity<List<Bike>> getAllBikes() {

        return ResponseEntity.ok(
                bikeRepository.findAll()
        );
    }

    @DeleteMapping("/bikes/{id}")
    public ResponseEntity<?> deleteBike(
            @PathVariable Long id) {

        if (!bikeRepository.existsById(id)) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "Bike not found"
                    );
        }

        bikeService.deleteBike(id);

        return ResponseEntity.ok(
                "Bike deleted successfully"
        );
    }

    // =====================================================
    // INVENTORY
    // =====================================================

    @GetMapping("/inventory")
    public ResponseEntity<List<BikeResponse>> getInventory() {

        return ResponseEntity.ok(
                bikeService.getAllBikes()
        );
    }

    // =====================================================
    // INVENTORY STATISTICS
    // =====================================================

    @GetMapping("/inventory/stats")
    public ResponseEntity<Map<String, Object>>
    getInventoryStats() {

        return ResponseEntity.ok(
                bikeService.getInventoryStats()
        );
    }

    // =====================================================
    // LOW STOCK
    // =====================================================

    @GetMapping("/inventory/low-stock")
    public ResponseEntity<List<BikeResponse>>
    getLowStockBikes() {

        return ResponseEntity.ok(
                bikeService.getLowStockBikes()
        );
    }

    // =====================================================
    // OUT OF STOCK
    // =====================================================

    @GetMapping("/inventory/out-of-stock")
    public ResponseEntity<List<BikeResponse>>
    getOutOfStockBikes() {

        return ResponseEntity.ok(
                bikeService.getOutOfStockBikes()
        );
    }

    // =====================================================
    // IN STOCK
    // =====================================================

    @GetMapping("/inventory/in-stock")
    public ResponseEntity<List<BikeResponse>>
    getInStockBikes() {

        return ResponseEntity.ok(
                bikeService.getInStockBikes()
        );
    }

    // =====================================================
    // SET EXACT STOCK
    // =====================================================

    @PutMapping("/inventory/{bikeId}/stock")
    public ResponseEntity<?> updateStock(
            @PathVariable Long bikeId,
            @RequestBody Map<String, Integer> request) {

        Integer quantity =
                request.get("quantity");

        if (quantity == null) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "Quantity is required"
                    );
        }

        return ResponseEntity.ok(
                bikeService.updateStock(
                        bikeId,
                        quantity
                )
        );
    }

    // =====================================================
    // INCREASE STOCK
    // =====================================================

    @PutMapping("/inventory/{bikeId}/increase")
    public ResponseEntity<?> increaseStock(
            @PathVariable Long bikeId,
            @RequestBody Map<String, Integer> request) {

        Integer quantity =
                request.get("quantity");

        if (quantity == null ||
                quantity <= 0) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "Quantity must be greater than 0"
                    );
        }

        return ResponseEntity.ok(
                bikeService.increaseStock(
                        bikeId,
                        quantity
                )
        );
    }

    // =====================================================
    // DECREASE STOCK
    // =====================================================

    @PutMapping("/inventory/{bikeId}/decrease")
    public ResponseEntity<?> decreaseStock(
            @PathVariable Long bikeId,
            @RequestBody Map<String, Integer> request) {

        Integer quantity =
                request.get("quantity");

        if (quantity == null ||
                quantity <= 0) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "Quantity must be greater than 0"
                    );
        }

        return ResponseEntity.ok(
                bikeService.decreaseStock(
                        bikeId,
                        quantity
                )
        );
    }

    // =====================================================
    // SEARCH INVENTORY
    // =====================================================

    @GetMapping("/inventory/search")
    public ResponseEntity<List<BikeResponse>>
    searchInventory(
            @RequestParam String keyword) {

        return ResponseEntity.ok(
                bikeService.searchBikes(
                        keyword
                )
        );
    }
}