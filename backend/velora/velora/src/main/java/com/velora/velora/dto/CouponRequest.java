package com.velora.velora.dto;

import com.velora.velora.entity.CouponType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CouponRequest(

        @NotBlank(message = "Coupon code is required")
        @Size(max = 50, message = "Coupon code cannot exceed 50 characters")
        String code,

        @NotBlank(message = "Description is required")
        String description,

        @NotNull(message = "Coupon type is required")
        CouponType type,

        @NotNull(message = "Discount value is required")
        @DecimalMin(value = "0.01", message = "Discount value must be greater than zero")
        BigDecimal value,

        @NotNull(message = "Minimum order is required")
        @DecimalMin(value = "0.00", message = "Minimum order cannot be negative")
        BigDecimal minOrder,

        @NotNull(message = "Maximum discount is required")
        @DecimalMin(value = "0.00", message = "Maximum discount cannot be negative")
        BigDecimal maxDiscount,

        @NotNull(message = "Usage limit is required")
        @Min(value = 1, message = "Usage limit must be at least 1")
        Integer usageLimit,

        @NotNull(message = "Expiry date is required")
        LocalDate expiry

) {
}