package com.velora.velora.controller;

import com.velora.velora.dto.CartRequest;
import com.velora.velora.dto.CartResponse;
import com.velora.velora.service.CartService;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @PostMapping("/add")
    public CartResponse addToCart(
            Authentication authentication,
            @RequestBody CartRequest request) {

        return cartService.addToCart(
                authentication.getName(), request);
    }

    @GetMapping
    public CartResponse getCart(
            Authentication authentication) {

        return cartService.getCart(
                authentication.getName());
    }

    @PutMapping("/{itemId}")
    public CartResponse updateQuantity(
            Authentication authentication,
            @PathVariable Long itemId,
            @RequestParam int quantity) {

        return cartService.updateQuantity(
                authentication.getName(), itemId, quantity);
    }

    @DeleteMapping("/{itemId}")
    public CartResponse removeItem(
            Authentication authentication,
            @PathVariable Long itemId) {

        return cartService.removeItem(
                authentication.getName(), itemId);
    }

    @DeleteMapping
    public CartResponse clearCart(
            Authentication authentication) {

        return cartService.clearCart(
                authentication.getName());
    }
}