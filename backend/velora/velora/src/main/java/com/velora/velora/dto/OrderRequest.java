package com.velora.velora.dto;

public record OrderRequest(

        String fullName,
        String phone,
        String address,
        String city,
        String state,
        String pincode

) {
}