package com.autoverse.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.autoverse.entity.Order;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    // =========================================================
    // USER - GET ALL ORDERS
    // =========================================================

    List<Order> findByUserEmail(String userEmail);

    // =========================================================
    // USER - GET ONLY VISIBLE / NON-ARCHIVED ORDERS
    //
    // archivedByUser = false
    //
    // Used by My Orders page.
    // =========================================================

    List<Order> findByUserEmailAndArchivedByUserFalse(
            String userEmail
    );

    // =========================================================
    // FIND ORDER BY BUSINESS ORDER ID
    // =========================================================

    Order findByOrderId(String orderId);
}