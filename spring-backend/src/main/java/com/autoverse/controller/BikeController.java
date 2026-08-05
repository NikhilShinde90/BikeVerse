package com.autoverse.controller;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.autoverse.dto.BikeRequest;
import com.autoverse.dto.BikeResponse;
import com.autoverse.service.BikeService;

@RestController
@RequestMapping("/api/bikes")
@CrossOrigin(origins = "http://localhost:5173")
public class BikeController {

    private final BikeService bikeService;

    public BikeController(BikeService bikeService) {
        this.bikeService = bikeService;
    }

    // =====================================================
    // ADD BIKE
    // POST /api/bikes
    // =====================================================

    @PostMapping
    public ResponseEntity<BikeResponse> addBike(
            @RequestBody BikeRequest request) {

        BikeResponse response =
                bikeService.addBike(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // =====================================================
    // UPLOAD BIKE IMAGE
    // POST /api/bikes/upload
    // =====================================================

    @PostMapping("/upload")
    public ResponseEntity<?> uploadImage(
            @RequestParam("file") MultipartFile file) {

        try {

            if (file == null || file.isEmpty()) {
                return ResponseEntity
                        .badRequest()
                        .body("Please select an image.");
            }

            String contentType = file.getContentType();

            if (contentType == null ||
                    !contentType.startsWith("image/")) {

                return ResponseEntity
                        .badRequest()
                        .body("Only image files are allowed.");
            }

            String originalName =
                    file.getOriginalFilename();

            String extension = "";

            if (originalName != null &&
                    originalName.contains(".")) {

                extension = originalName.substring(
                        originalName.lastIndexOf(".")
                );
            }

            // Generate unique filename to prevent overwrite
            String fileName =
                    UUID.randomUUID() + extension;

            String uploadDir = "uploads/";

            File directory =
                    new File(uploadDir);

            if (!directory.exists()) {
                directory.mkdirs();
            }

            Path filePath =
                    Paths.get(uploadDir)
                            .resolve(fileName)
                            .normalize();

            Files.write(
                    filePath,
                    file.getBytes()
            );

            return ResponseEntity.ok(
                    Map.of(
                            "fileName", fileName,
                            "imageUrl", "/uploads/" + fileName
                    )
            );

        } catch (Exception e) {

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Image upload failed.");
        }
    }

    // =====================================================
    // GET ALL BIKES
    // GET /api/bikes
    // =====================================================

    @GetMapping
    public ResponseEntity<List<BikeResponse>>
    getAllBikes() {

        return ResponseEntity.ok(
                bikeService.getAllBikes()
        );
    }

    // =====================================================
    // GET BIKE BY ID
    // GET /api/bikes/10
    // =====================================================

    @GetMapping("/{id}")
    public ResponseEntity<BikeResponse>
    getBikeById(@PathVariable Long id) {

        return ResponseEntity.ok(
                bikeService.getBikeById(id)
        );
    }

    // =====================================================
    // GET BIKES BY CATEGORY
    // GET /api/bikes/category/Sports
    // =====================================================

    @GetMapping("/category/{category}")
    public ResponseEntity<List<BikeResponse>>
    getBikesByCategory(
            @PathVariable String category) {

        return ResponseEntity.ok(
                bikeService.getBikesByCategory(category)
        );
    }

    // =====================================================
    // GET BIKES BY DEALER
    // GET /api/bikes/dealer/KTM
    // =====================================================

    @GetMapping("/dealer/{dealerName}")
    public ResponseEntity<List<BikeResponse>>
    getBikesByDealer(
            @PathVariable String dealerName) {

        return ResponseEntity.ok(
                bikeService.getBikesByDealer(dealerName)
        );
    }

    // =====================================================
    // UPDATE BIKE
    // PUT /api/bikes/10
    // =====================================================

    @PutMapping("/{id}")
    public ResponseEntity<BikeResponse>
    updateBike(
            @PathVariable Long id,
            @RequestBody BikeRequest request) {

        return ResponseEntity.ok(
                bikeService.updateBike(
                        id,
                        request
                )
        );
    }

    // =====================================================
    // DELETE BIKE
    // DELETE /api/bikes/10
    // =====================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteBike(
            @PathVariable Long id) {

        bikeService.deleteBike(id);

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Bike deleted successfully"
                )
        );
    }

    // =====================================================
    // SET EXACT STOCK
    //
    // PUT /api/bikes/10/stock
    //
    // Body:
    // {
    //    "quantity": 25
    // }
    // =====================================================

    @PutMapping("/{id}/stock")
    public ResponseEntity<BikeResponse>
    updateStock(
            @PathVariable Long id,
            @RequestBody Map<String, Integer> body) {

        Integer quantity =
                body.get("quantity");

        return ResponseEntity.ok(
                bikeService.updateStock(
                        id,
                        quantity
                )
        );
    }

    // =====================================================
    // INCREASE STOCK
    //
    // PUT /api/bikes/10/stock/increase
    //
    // Body:
    // {
    //    "quantity": 5
    // }
    // =====================================================

    @PutMapping("/{id}/stock/increase")
    public ResponseEntity<BikeResponse>
    increaseStock(
            @PathVariable Long id,
            @RequestBody Map<String, Integer> body) {

        Integer quantity =
                body.get("quantity");

        return ResponseEntity.ok(
                bikeService.increaseStock(
                        id,
                        quantity
                )
        );
    }

    // =====================================================
    // DECREASE STOCK
    //
    // PUT /api/bikes/10/stock/decrease
    //
    // Body:
    // {
    //    "quantity": 2
    // }
    // =====================================================

    @PutMapping("/{id}/stock/decrease")
    public ResponseEntity<BikeResponse>
    decreaseStock(
            @PathVariable Long id,
            @RequestBody Map<String, Integer> body) {

        Integer quantity =
                body.get("quantity");

        return ResponseEntity.ok(
                bikeService.decreaseStock(
                        id,
                        quantity
                )
        );
    }

    // =====================================================
    // GET IN-STOCK BIKES
    // GET /api/bikes/inventory/in-stock
    // =====================================================

    @GetMapping("/inventory/in-stock")
    public ResponseEntity<List<BikeResponse>>
    getInStockBikes() {

        return ResponseEntity.ok(
                bikeService.getInStockBikes()
        );
    }

    // =====================================================
    // GET LOW-STOCK BIKES
    // GET /api/bikes/inventory/low-stock
    // =====================================================

    @GetMapping("/inventory/low-stock")
    public ResponseEntity<List<BikeResponse>>
    getLowStockBikes() {

        return ResponseEntity.ok(
                bikeService.getLowStockBikes()
        );
    }

    // =====================================================
    // GET OUT-OF-STOCK BIKES
    // GET /api/bikes/inventory/out-of-stock
    // =====================================================

    @GetMapping("/inventory/out-of-stock")
    public ResponseEntity<List<BikeResponse>>
    getOutOfStockBikes() {

        return ResponseEntity.ok(
                bikeService.getOutOfStockBikes()
        );
    }

    // =====================================================
    // INVENTORY STATISTICS
    // GET /api/bikes/inventory/stats
    // =====================================================

    @GetMapping("/inventory/stats")
    public ResponseEntity<Map<String, Object>>
    getInventoryStats() {

        return ResponseEntity.ok(
                bikeService.getInventoryStats()
        );
    }

    // =====================================================
    // SEARCH INVENTORY
    //
    // GET /api/bikes/search?keyword=KTM
    // =====================================================

    @GetMapping("/search")
    public ResponseEntity<List<BikeResponse>>
    searchBikes(
            @RequestParam String keyword) {

        return ResponseEntity.ok(
                bikeService.searchBikes(keyword)
        );
    }
}