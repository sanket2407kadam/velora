
package com.velora.velora.service;

import com.velora.velora.dto.ReturnRequestCreateRequest;
import com.velora.velora.entity.*;
import com.velora.velora.repository.OrderRepository;
import com.velora.velora.repository.ReturnRequestRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ReturnRequestService {

    private final OrderRepository orderRepository;
    private final ReturnRequestRepository returnRequestRepository;

    public ReturnRequestService(
            OrderRepository orderRepository,
            ReturnRequestRepository returnRequestRepository
    ) {
        this.orderRepository = orderRepository;
        this.returnRequestRepository = returnRequestRepository;
    }

    @Transactional
    public ReturnRequest createReturnRequest(
            ReturnRequestCreateRequest request,
            String customerEmail
    ) {

        if (request.orderId() == null || request.orderItemId() == null) {
            throw new IllegalArgumentException(
                    "Order details are required"
            );
        }

        if (request.quantity() <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than zero"
            );
        }

        if (request.reason() == null || request.reason().isBlank()) {
            throw new IllegalArgumentException(
                    "Return reason is required"
            );
        }

        Order order = orderRepository
                .findByIdAndUserEmail(request.orderId(), customerEmail)
                .orElseThrow(() ->
                        new IllegalArgumentException("Order not found")
                );

        // Return allowed only for delivered orders
        if (order.getStatus() != OrderStatus.DELIVERED) {
            throw new IllegalArgumentException(
                    "Return is allowed only for delivered orders"
            );
        }

        OrderItem orderItem = order.getItems()
                .stream()
                .filter(item ->
                        item.getId().equals(request.orderItemId())
                )
                .findFirst()
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Product does not belong to this order"
                        )
                );

        List<ReturnRequest> existingRequests =
                returnRequestRepository.findByOrderItem_Id(
                        orderItem.getId()
                );

        int alreadyRequestedQuantity = existingRequests.stream()
                .filter(returnRequest ->
                        returnRequest.getReturnStatus()
                                != ReturnStatus.REJECTED
                )
                .mapToInt(ReturnRequest::getQuantity)
                .sum();

        int availableQuantity =
                orderItem.getQuantity() - alreadyRequestedQuantity;

        if (request.quantity() > availableQuantity) {
            throw new IllegalArgumentException(
                    "Requested quantity exceeds available return quantity"
            );
        }

        BigDecimal amount = orderItem.getPrice()
                .multiply(BigDecimal.valueOf(request.quantity()));

        ReturnRequest returnRequest = new ReturnRequest();

        returnRequest.setOrder(order);
        returnRequest.setOrderItem(orderItem);
        returnRequest.setCustomerEmail(order.getUserEmail());
        returnRequest.setCustomerName(order.getFullName());
        returnRequest.setProductName(orderItem.getName());
        returnRequest.setQuantity(request.quantity());
        returnRequest.setAmount(amount);
        returnRequest.setReason(request.reason().trim());
        returnRequest.setDetails(
                request.details() == null ? "" : request.details().trim()
        );

        return returnRequestRepository.save(returnRequest);
    }
}
