package com.velora.velora.dto;

import java.math.BigDecimal;

public record OrderItemResponse(

        Long id,
        Long productId,
        String name,
        String imageUrl,
        String size,
        String color,
        int quantity,
        BigDecimal price,
        BigDecimal total

) {
}