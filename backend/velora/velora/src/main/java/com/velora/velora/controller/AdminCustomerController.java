
package com.velora.velora.controller;

import com.velora.velora.dto.CustomerResponse;
import com.velora.velora.dto.CustomerStatusRequest;
import com.velora.velora.dto.OrderResponse;
import com.velora.velora.entity.Role;
import com.velora.velora.entity.User;
import com.velora.velora.repository.UserRepository;
import com.velora.velora.service.OrderService;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/admin/customers")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCustomerController {

    private final UserRepository userRepository;
    private final OrderService orderService;

    public AdminCustomerController(
            UserRepository userRepository,
            OrderService orderService
    ) {
        this.userRepository = userRepository;
        this.orderService = orderService;
    }

    @GetMapping
    public List<CustomerResponse> getAllCustomers() {

        List<OrderResponse> allOrders = orderService.getAllOrders();

        return userRepository.findByRole(Role.CUSTOMER)
                .stream()
                .map(user -> mapCustomer(user, allOrders))
                .toList();
    }

    @PatchMapping("/{id}/status")
    public CustomerResponse updateCustomerStatus(
            @PathVariable Long id,
            @RequestBody CustomerStatusRequest request
    ) {

        User user = userRepository.findById(id)
                .filter(customer -> customer.getRole() == Role.CUSTOMER)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Customer not found"
                ));

        user.setActive(request.active());

        User updatedUser = userRepository.save(user);

        List<OrderResponse> allOrders = orderService.getAllOrders();

        return mapCustomer(updatedUser, allOrders);
    }

    private CustomerResponse mapCustomer(
            User user,
            List<OrderResponse> allOrders
    ) {

        List<OrderResponse> customerOrders = allOrders.stream()
                .filter(order ->
                        order.userEmail() != null
                                && order.userEmail().equalsIgnoreCase(user.getEmail())
                )
                .toList();

        BigDecimal spent = customerOrders.stream()
                .filter(order ->
                        order.status() != null
                                && !order.status().name().equals("CANCELLED")
                )
                .map(OrderResponse::totalAmount)
                .filter(amount -> amount != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        String city = customerOrders.stream()
                .filter(order -> order.city() != null
                        && !order.city().isBlank())
                .findFirst()
                .map(OrderResponse::city)
                .orElse("—");

        return new CustomerResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                city,
                user.getCreatedAt(),
                customerOrders.size(),
                spent,
                user.isActive()
        );
    }
}
