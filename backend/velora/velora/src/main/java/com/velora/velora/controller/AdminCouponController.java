package com.velora.velora.controller;

import com.velora.velora.dto.CouponRequest;
import com.velora.velora.entity.Coupon;
import com.velora.velora.service.CouponService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/coupons")
public class AdminCouponController {

    private final CouponService couponService;

    public AdminCouponController(CouponService couponService) {
        this.couponService = couponService;
    }

    // GET: All coupons
    @GetMapping
    public ResponseEntity<List<Coupon>> getAllCoupons() {
        return ResponseEntity.ok(couponService.getAllCoupons());
    }

    // POST: Create coupon
    @PostMapping
    public ResponseEntity<Coupon> createCoupon(
            @Valid @RequestBody CouponRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(couponService.createCoupon(request));
    }

    // PUT: Update coupon
    @PutMapping("/{id}")
    public ResponseEntity<Coupon> updateCoupon(
            @PathVariable Long id,
            @Valid @RequestBody CouponRequest request
    ) {
        return ResponseEntity.ok(
                couponService.updateCoupon(id, request)
        );
    }

    // PATCH: Activate / Deactivate coupon
    @PatchMapping("/{id}/status")
    public ResponseEntity<Coupon> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> request
    ) {
        return ResponseEntity.ok(
                couponService.updateStatus(id, request.get("active"))
        );
    }

    // DELETE: Delete coupon
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCoupon(@PathVariable Long id) {
        couponService.deleteCoupon(id);
        return ResponseEntity.noContent().build();
    }
}