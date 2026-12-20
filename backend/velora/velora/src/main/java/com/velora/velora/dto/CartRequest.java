package com.velora.velora.dto;

public record CartRequest(
        Long productId,
        Integer quantity
) {
}