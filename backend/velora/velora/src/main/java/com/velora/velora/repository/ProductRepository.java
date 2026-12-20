package com.velora.velora.repository;

import com.velora.velora.entity.Category;
import com.velora.velora.entity.Product;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository
        extends JpaRepository<Product, Long> {

    List<Product> findByCategory(Category category);

    List<Product> findByActiveTrue();

    List<Product> findByCategoryAndActiveTrue(
            Category category
    );

    Optional<Product> findByIdAndActiveTrue(Long id);

    List<Product> findByNameContainingIgnoreCaseAndActiveTrue(
            String name
    );
}