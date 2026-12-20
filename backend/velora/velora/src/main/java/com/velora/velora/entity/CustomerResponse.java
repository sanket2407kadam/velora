
package com.velora.velora.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CustomerResponse(
        Long id,
        String name,
        String email,
        String phone,
        String city,
        LocalDateTime joinedAt,
        int orders,
        BigDecimal spent,
        boolean active
) {}
