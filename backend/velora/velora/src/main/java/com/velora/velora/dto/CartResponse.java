package com.velora.velora.dto;

import java.math.BigDecimal;
import java.util.List;

public record CartResponse(
        Long cartId,
        String userEmail,
        List<CartItemResponse> items,
        int totalItems,
        BigDecimal totalAmount
) {
}