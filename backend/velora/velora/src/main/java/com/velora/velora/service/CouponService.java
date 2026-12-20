package com.velora.velora.service;

import com.velora.velora.dto.CouponRequest;
import com.velora.velora.entity.Coupon;
import com.velora.velora.repository.CouponRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class CouponService {

    private final CouponRepository couponRepository;

    public CouponService(CouponRepository couponRepository) {
        this.couponRepository = couponRepository;
    }

    // Get all coupons
    @Transactional(readOnly = true)
    public List<Coupon> getAllCoupons() {
        return couponRepository.findAll();
    }

    // Create coupon
    public Coupon createCoupon(CouponRequest request) {

        String code = normalizeCode(request.code());

        if (couponRepository.existsByCodeIgnoreCase(code)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Coupon code already exists"
            );
        }

        validateDiscount(request);

        Coupon coupon = new Coupon();

        applyRequest(coupon, request, code);

        coupon.setUsed(0);
        coupon.setActive(true);

        return couponRepository.save(coupon);
    }

    // Update coupon
    public Coupon updateCoupon(Long id, CouponRequest request) {

        Coupon coupon = findCoupon(id);
        String code = normalizeCode(request.code());

        if (couponRepository.existsByCodeIgnoreCaseAndIdNot(code, id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Coupon code already exists"
            );
        }

        validateDiscount(request);

        applyRequest(coupon, request, code);

        // Existing used count and active status are preserved.
        return couponRepository.save(coupon);
    }

    // Activate / Deactivate coupon
    public Coupon updateStatus(Long id, Boolean active) {

        if (active == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Active status is required"
            );
        }

        Coupon coupon = findCoupon(id);
        coupon.setActive(active);

        return couponRepository.save(coupon);
    }

    // Delete coupon
    public void deleteCoupon(Long id) {
        Coupon coupon = findCoupon(id);
        couponRepository.delete(coupon);
    }

    // Find coupon by ID
    private Coupon findCoupon(Long id) {
        return couponRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Coupon not found"
                ));
    }

    // Apply request data
    private void applyRequest(
            Coupon coupon,
            CouponRequest request,
            String code
    ) {
        coupon.setCode(code);
        coupon.setDescription(request.description().trim());
        coupon.setType(request.type());
        coupon.setValue(request.value());
        coupon.setMinOrder(request.minOrder());
        coupon.setMaxDiscount(request.maxDiscount());
        coupon.setUsageLimit(request.usageLimit());
        coupon.setExpiry(request.expiry());
    }

    // Normalize coupon code
    private String normalizeCode(String code) {
        return code.trim().toUpperCase(Locale.ROOT);
    }

    // Validate discount values
    private void validateDiscount(CouponRequest request) {

        if (request.type() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Coupon type is required"
            );
        }

        if (request.type().name().equals("PERCENTAGE")
                && request.value().compareTo(new BigDecimal("100")) > 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Percentage discount cannot exceed 100"
            );
        }
    }
}