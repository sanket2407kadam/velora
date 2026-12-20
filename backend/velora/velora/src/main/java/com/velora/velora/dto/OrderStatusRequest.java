package com.velora.velora.dto;

import com.velora.velora.entity.OrderStatus;

public record OrderStatusRequest(

        OrderStatus status

) {
}