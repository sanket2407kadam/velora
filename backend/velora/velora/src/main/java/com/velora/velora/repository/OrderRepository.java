package com.velora.velora.repository;

import com.velora.velora.entity.Order;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository
        extends JpaRepository<Order, Long> {

    List<Order> findByUserEmailOrderByOrderDateDesc(
            String userEmail
    );

    Optional<Order> findByIdAndUserEmail(
            Long id, String userEmail
    );

    List<Order> findAllByOrderByOrderDateDesc();
}