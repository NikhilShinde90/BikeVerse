package com.autoverse.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.autoverse.entity.Dealer;

public interface DealerRepository extends JpaRepository<Dealer, Long> {

    Optional<Dealer> findByNameAndPassword(String name, String password);
    Optional<Dealer> findByName(String name);
}