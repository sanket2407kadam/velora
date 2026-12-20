package com.velora.velora.service;

import com.velora.velora.dto.*;
import com.velora.velora.entity.*;
import com.velora.velora.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;

    public OrderService(
            OrderRepository orderRepository,
            CartRepository cartRepository) {

        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
    }

    public OrderResponse placeOrder(
            String email, OrderRequest request) {

        if (request == null
                || request.fullName() == null
                || request.fullName().isBlank()
                || request.phone() == null
                || request.phone().isBlank()
                || request.address() == null
                || request.address().isBlank()
                || request.city() == null
                || request.city().isBlank()
                || request.state() == null
                || request.state().isBlank()
                || request.pincode() == null
                || request.pincode().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "All shipping details are required"
            );
        }

        Cart cart = cartRepository.findByUserEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Cart not found"
                        ));

        if (cart.getItems().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cart is empty"
            );
        }

        Order order = new Order();

        order.setUserEmail(email);
        order.setFullName(request.fullName().trim());
        order.setPhone(request.phone().trim());
        order.setAddress(request.address().trim());
        order.setCity(request.city().trim());
        order.setState(request.state().trim());
        order.setPincode(request.pincode().trim());

        // Cash on Delivery
        order.setPaymentMethod("COD");
        order.setStatus(OrderStatus.PENDING);

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (CartItem cartItem : cart.getItems()) {

            Product product = cartItem.getProduct();

            int quantity = cartItem.getQuantity();

            if (!Boolean.TRUE.equals(product.getActive())) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Product unavailable: "
                                + product.getName()
                );
            }

            if (quantity <= 0
                    || quantity > product.getStock()) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Insufficient stock: "
                                + product.getName()
                );
            }

            BigDecimal price = getProductPrice(product);

            BigDecimal total = price.multiply(
                    BigDecimal.valueOf(quantity)
            );

            OrderItem orderItem = new OrderItem();

            orderItem.setProductId(product.getId());
            orderItem.setName(product.getName());
            orderItem.setImageUrl(product.getImageUrl());
            orderItem.setSize(product.getSize());
            orderItem.setColor(product.getColor());
            orderItem.setQuantity(quantity);
            orderItem.setPrice(price);
            orderItem.setTotal(total);

            order.addItem(orderItem);

            // Reduce product stock
            product.setStock(
                    product.getStock() - quantity
            );

            totalAmount = totalAmount.add(total);
        }

        order.setTotalAmount(totalAmount);

        Order savedOrder = orderRepository.save(order);

        // Clear cart after placing order
        cart.getItems().clear();

        cartRepository.save(cart);

        return mapToResponse(savedOrder);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(String email) {

        return orderRepository
                .findByUserEmailOrderByOrderDateDesc(email)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(
            String email, Long orderId) {

        Order order = orderRepository
                .findByIdAndUserEmail(orderId, email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Order not found"
                        ));

        return mapToResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {

        return orderRepository
                .findAllByOrderByOrderDateDesc()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public OrderResponse updateStatus(
            Long orderId, OrderStatusRequest request) {

        if (request == null || request.status() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Order status is required"
            );
        }

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Order not found"
                        ));

        OrderStatus current = order.getStatus();
        OrderStatus next = request.status();

        if (current == next) {
            return mapToResponse(order);
        }

        boolean allowed = switch (current) {

            case PENDING ->
                    next == OrderStatus.CONFIRMED
                            || next == OrderStatus.CANCELLED;

            case CONFIRMED ->
                    next == OrderStatus.SHIPPED
                            || next == OrderStatus.CANCELLED;

            case SHIPPED ->
                    next == OrderStatus.OUT_FOR_DELIVERY;

            case OUT_FOR_DELIVERY ->
                    next == OrderStatus.DELIVERED;

            default -> false;
        };

        if (!allowed) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid order status transition"
            );
        }

        order.setStatus(next);

        return mapToResponse(
                orderRepository.save(order)
        );
    }

    private BigDecimal getProductPrice(Product product) {

        if (product.getDiscountPrice() != null
                && product.getDiscountPrice()
                .compareTo(BigDecimal.ZERO) > 0
                && product.getDiscountPrice()
                .compareTo(product.getPrice()) < 0) {

            return product.getDiscountPrice();
        }

        return product.getPrice();
    }

    private OrderResponse mapToResponse(Order order) {

        List<OrderItemResponse> items = order.getItems()
                .stream()
                .map(item -> new OrderItemResponse(
                        item.getId(),
                        item.getProductId(),
                        item.getName(),
                        item.getImageUrl(),
                        item.getSize(),
                        item.getColor(),
                        item.getQuantity(),
                        item.getPrice(),
                        item.getTotal()
                ))
                .toList();

        return new OrderResponse(
                order.getId(),
                order.getUserEmail(),
                order.getFullName(),
                order.getPhone(),
                order.getAddress(),
                order.getCity(),
                order.getState(),
                order.getPincode(),
                order.getTotalAmount(),
                order.getPaymentMethod(),
                order.getStatus(),
                order.getOrderDate(),
                items
        );
    }
}