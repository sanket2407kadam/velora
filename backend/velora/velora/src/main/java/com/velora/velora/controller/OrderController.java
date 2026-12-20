package com.velora.velora.controller;

import com.velora.velora.dto.*;
import com.velora.velora.service.OrderService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {

        this.orderService = orderService;
    }

    @PostMapping
    public OrderResponse placeOrder(
            Authentication authentication,
            @RequestBody OrderRequest request) {

        return orderService.placeOrder(
                authentication.getName(), request
        );
    }

    @GetMapping("/my")
    public List<OrderResponse> getMyOrders(
            Authentication authentication) {

        return orderService.getMyOrders(
                authentication.getName()
        );
    }

    @GetMapping("/{orderId}")
    public OrderResponse getOrderById(
            Authentication authentication,
            @PathVariable Long orderId) {

        return orderService.getOrderById(
                authentication.getName(), orderId
        );
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/all")
    public List<OrderResponse> getAllOrders() {

        return orderService.getAllOrders();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/admin/{orderId}/status")
    public OrderResponse updateStatus(
            @PathVariable Long orderId,
            @RequestBody OrderStatusRequest request) {

        return orderService.updateStatus(orderId, request);
    }
}