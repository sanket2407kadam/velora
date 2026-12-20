package com.velora.velora.controller;

import com.velora.velora.dto.ReturnRequestCreateRequest;
import com.velora.velora.entity.ReturnRequest;
import com.velora.velora.service.ReturnRequestService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/returns")
@CrossOrigin(origins = "http://localhost:3000")
public class ReturnRequestController {

    private final ReturnRequestService returnRequestService;

    public ReturnRequestController(
            ReturnRequestService returnRequestService
    ) {
        this.returnRequestService = returnRequestService;
    }

    // Customer creates a return request
    @PostMapping
    public ResponseEntity<?> createReturnRequest(
            @RequestBody ReturnRequestCreateRequest request,
            Authentication authentication
    ) {

        try {
            String customerEmail = authentication.getName();

            ReturnRequest savedRequest =
                    returnRequestService.createReturnRequest(
                            request,
                            customerEmail
                    );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(savedRequest.getId());

        } catch (IllegalArgumentException ex) {

            return ResponseEntity
                    .badRequest()
                    .body(ex.getMessage());
        }
    }
}