package com.velora.velora.controller;

import com.velora.velora.dto.ProductResponse;
import com.velora.velora.entity.Category;
import com.velora.velora.service.ProductService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class PublicProductController {

    private final ProductService productService;

    public PublicProductController(
            ProductService productService) {
        this.productService = productService;
    }

    // Get All Active Products
    @GetMapping
    public ResponseEntity<List<ProductResponse>>
    getAllProducts() {

        return ResponseEntity.ok(
                productService.getActiveProducts()
        );
    }

    // Get Active Product By ID
    @GetMapping("/{id}")
    public ResponseEntity<ProductResponse>
    getProductById(@PathVariable Long id) {

        return ResponseEntity.ok(
                productService.getActiveProductById(id)
        );
    }

    @GetMapping("/search")
    public ResponseEntity<List<ProductResponse>> searchProducts(
            @RequestParam("name") String name) {

        return ResponseEntity.ok(
                productService.searchProducts(name)
        );
    }
    // Get Products By Category
    @GetMapping("/category/{category}")
    public ResponseEntity<List<ProductResponse>>
    getProductsByCategory(
            @PathVariable Category category) {

        return ResponseEntity.ok(
                productService.getProductsByCategory(category)
        );
    }
}