package com.autoverse.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.autoverse.entity.Cart;

public interface CartRepository extends JpaRepository<Cart, Long> {

    List<Cart> findByUser_Id(Long userId);

    Optional<Cart> findByUser_IdAndBike_Id(Long userId, Long bikeId);

    long countByUser_Id(Long userId);

    void deleteByUser_Id(Long userId);
}