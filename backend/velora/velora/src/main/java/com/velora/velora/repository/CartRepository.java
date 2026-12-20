package com.velora.velora.repository;

import com.velora.velora.entity.Cart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CartRepository
        extends JpaRepository<Cart, Long> {

    Optional<Cart> findByUserEmail(String userEmail);
}