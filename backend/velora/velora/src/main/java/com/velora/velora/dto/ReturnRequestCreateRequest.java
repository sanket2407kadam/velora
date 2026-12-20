package com.velora.velora.dto;

public record ReturnRequestCreateRequest(
        Long orderId,
        Long orderItemId,
        int quantity,
        String reason,
        String details
) {
}