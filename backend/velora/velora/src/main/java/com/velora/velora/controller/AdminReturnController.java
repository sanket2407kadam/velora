
package com.velora.velora.controller;

import com.velora.velora.entity.ReturnRequest;
import com.velora.velora.entity.ReturnStatus;
import com.velora.velora.entity.RefundStatus;
import com.velora.velora.repository.ReturnRequestRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/returns")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminReturnController {

    private final ReturnRequestRepository returnRequestRepository;

    public AdminReturnController(
            ReturnRequestRepository returnRequestRepository
    ) {
        this.returnRequestRepository = returnRequestRepository;
    }

    // Get all return requests
    @GetMapping
    public ResponseEntity<List<ReturnRequest>> getAllReturns() {

        List<ReturnRequest> returns =
                returnRequestRepository.findAll();

        return ResponseEntity.ok(returns);
    }

    // Approve return request
    @PatchMapping("/{id}/approve")
    public ResponseEntity<?> approveReturn(@PathVariable Long id) {

        return returnRequestRepository.findById(id)
                .map(returnRequest -> {

                    if (returnRequest.getReturnStatus()
                            != ReturnStatus.PENDING) {
                        return ResponseEntity.badRequest()
                                .body("Only pending requests can be approved");
                    }

                    returnRequest.setReturnStatus(ReturnStatus.APPROVED);

                    returnRequestRepository.save(returnRequest);

                    return ResponseEntity.ok("Return request approved");
                })
                .orElseGet(() ->
                        ResponseEntity.notFound().build()
                );
    }

    // Reject return request
    @PatchMapping("/{id}/reject")
    public ResponseEntity<?> rejectReturn(@PathVariable Long id) {

        return returnRequestRepository.findById(id)
                .map(returnRequest -> {

                    if (returnRequest.getReturnStatus()
                            != ReturnStatus.PENDING) {
                        return ResponseEntity.badRequest()
                                .body("Only pending requests can be rejected");
                    }

                    returnRequest.setReturnStatus(ReturnStatus.REJECTED);

                    returnRequestRepository.save(returnRequest);

                    return ResponseEntity.ok("Return request rejected");
                })
                .orElseGet(() ->
                        ResponseEntity.notFound().build()
                );
    }

    // Mark refund as processing
    @PatchMapping("/{id}/refund-processing")
    public ResponseEntity<?> markRefundProcessing(
            @PathVariable Long id
    ) {

        return returnRequestRepository.findById(id)
                .map(returnRequest -> {

                    if (returnRequest.getReturnStatus()
                            != ReturnStatus.APPROVED) {
                        return ResponseEntity.badRequest()
                                .body("Only approved returns can be processed");
                    }

                    returnRequest.setRefundStatus(RefundStatus.PROCESSING);

                    returnRequestRepository.save(returnRequest);

                    return ResponseEntity.ok("Refund marked as processing");
                })
                .orElseGet(() ->
                        ResponseEntity.notFound().build()
                );
    }

    // Mark refund as completed
    @PatchMapping("/{id}/refunded")
    public ResponseEntity<?> markRefunded(
            @PathVariable Long id
    ) {

        return returnRequestRepository.findById(id)
                .map(returnRequest -> {

                    if (returnRequest.getReturnStatus()
                            != ReturnStatus.APPROVED) {
                        return ResponseEntity.badRequest()
                                .body("Only approved returns can be refunded");
                    }

                    returnRequest.setRefundStatus(RefundStatus.REFUNDED);
                    returnRequest.setReturnStatus(ReturnStatus.COMPLETED);

                    returnRequestRepository.save(returnRequest);

                    return ResponseEntity.ok("Refund marked as completed");
                })
                .orElseGet(() ->
                        ResponseEntity.notFound().build()
                );
    }
}
