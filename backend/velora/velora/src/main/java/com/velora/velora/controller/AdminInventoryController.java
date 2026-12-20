package com.velora.velora.controller;

import com.velora.velora.dto.InventoryRequest;
import com.velora.velora.dto.ProductResponse;
import com.velora.velora.service.ProductService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/inventory")
public class AdminInventoryController {

    private final ProductService productService;

    public AdminInventoryController(
            ProductService productService) {
        this.productService = productService;
    }

    // Update stock quantity
    @PatchMapping("/{id}/stock")
    public ResponseEntity<ProductResponse> updateStock(
            @PathVariable Long id,
            @Valid @RequestBody InventoryRequest request) {

        return ResponseEntity.ok(
                productService.updateStock(
                        id,
                        request.getStock()
                )
        );
    }
}