package com.autoverse.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.autoverse.entity.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByOrderId(String orderId);
    
    
}