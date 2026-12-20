
package com.velora.velora.dto;

public record ProfileResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        String role
) {
}
