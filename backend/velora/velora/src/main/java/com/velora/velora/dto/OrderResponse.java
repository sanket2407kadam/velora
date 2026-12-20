package com.velora.velora.dto;

import com.velora.velora.entity.OrderStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(

        Long orderId,
        String userEmail,
        String fullName,
        String phone,
        String address,
        String city,
        String state,
        String pincode,
        BigDecimal totalAmount,
        String paymentMethod,
        OrderStatus status,
        LocalDateTime orderDate,
        List<OrderItemResponse> items

) {
}