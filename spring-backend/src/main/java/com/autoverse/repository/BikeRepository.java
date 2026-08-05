package com.autoverse.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.autoverse.entity.Bike;

@Repository
public interface BikeRepository extends JpaRepository<Bike, Long> {

    // =====================================================
    // CATEGORY
    // =====================================================

    List<Bike> findByCategoryContainingIgnoreCase(String category);


    // =====================================================
    // DEALER
    // =====================================================

    List<Bike> findByDealerName(String dealerName);


    // =====================================================
    // INVENTORY - IN STOCK
    // =====================================================

    List<Bike> findByStockQuantityGreaterThan(Integer quantity);


    // =====================================================
    // INVENTORY - OUT OF STOCK
    // =====================================================

    List<Bike> findByStockQuantity(Integer quantity);


    // =====================================================
    // INVENTORY - LOW STOCK
    // Example: stock between 1 and 5
    // =====================================================

    List<Bike> findByStockQuantityBetween(
            Integer minStock,
            Integer maxStock
    );


    // =====================================================
    // TOTAL STOCK
    // =====================================================

    @Query("""
        SELECT COALESCE(SUM(b.stockQuantity), 0)
        FROM Bike b
    """)
    Long getTotalStock();


    // =====================================================
    // COUNT OUT OF STOCK BIKES
    // =====================================================

    long countByStockQuantity(Integer quantity);


    // =====================================================
    // COUNT LOW STOCK BIKES
    // =====================================================

    long countByStockQuantityBetween(
            Integer minStock,
            Integer maxStock
    );


    // =====================================================
    // SEARCH BIKE BY NAME
    // =====================================================

    List<Bike> findByNameContainingIgnoreCase(String name);


    // =====================================================
    // SEARCH BIKE BY BRAND
    // =====================================================

    List<Bike> findByBrandContainingIgnoreCase(String brand);


    // =====================================================
    // DEALER + CATEGORY
    // =====================================================

    List<Bike> findByDealerNameAndCategoryContainingIgnoreCase(
            String dealerName,
            String category
    );
}