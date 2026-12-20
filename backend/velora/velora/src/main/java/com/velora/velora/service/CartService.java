package com.velora.velora.service;

import com.velora.velora.dto.*;
import com.velora.velora.entity.*;
import com.velora.velora.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class CartService {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;

    public CartService(
            CartRepository cartRepository,
            ProductRepository productRepository) {

        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
    }

    private Cart getOrCreateCart(String email) {

        return cartRepository.findByUserEmail(email)
                .orElseGet(() -> {

                    Cart cart = new Cart();
                    cart.setUserEmail(email);

                    return cartRepository.save(cart);
                });
    }

    public CartResponse addToCart(
            String email, CartRequest request) {

        if (request.productId() == null
                || request.quantity() == null
                || request.quantity() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Valid product ID and quantity required");
        }

        Product product = productRepository
                .findByIdAndActiveTrue(request.productId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found"));

        Cart cart = getOrCreateCart(email);

        CartItem existingItem = cart.getItems()
                .stream()
                .filter(item -> item.getProduct().getId()
                        .equals(product.getId()))
                .findFirst()
                .orElse(null);

        int currentQuantity = existingItem == null
                ? 0 : existingItem.getQuantity();

        long newQuantity = (long) currentQuantity
                + request.quantity();

        if (newQuantity > product.getStock()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Insufficient stock");
        }

        if (existingItem != null) {

            existingItem.setQuantity((int) newQuantity);

        } else {

            CartItem item = new CartItem();
            item.setProduct(product);
            item.setQuantity(request.quantity());

            cart.addItem(item);
        }

        cartRepository.save(cart);

        return mapToResponse(cart);
    }

    public CartResponse getCart(String email) {

        return mapToResponse(getOrCreateCart(email));
    }

    public CartResponse updateQuantity(
            String email, Long itemId, int quantity) {

        if (quantity <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be greater than zero");
        }

        Cart cart = getOrCreateCart(email);

        CartItem item = findCartItem(cart, itemId);

        if (!Boolean.TRUE.equals(item.getProduct().getActive())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product is unavailable");
        }

        if (quantity > item.getProduct().getStock()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Insufficient stock");
        }

        item.setQuantity(quantity);

        cartRepository.save(cart);

        return mapToResponse(cart);
    }

    public CartResponse removeItem(
            String email, Long itemId) {

        Cart cart = getOrCreateCart(email);

        CartItem item = findCartItem(cart, itemId);

        cart.removeItem(item);

        cartRepository.save(cart);

        return mapToResponse(cart);
    }

    public CartResponse clearCart(String email) {

        Cart cart = getOrCreateCart(email);

        cart.getItems().clear();

        cartRepository.save(cart);

        return mapToResponse(cart);
    }

    private CartItem findCartItem(
            Cart cart, Long itemId) {

        return cart.getItems()
                .stream()
                .filter(item -> item.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Cart item not found"));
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

    private CartResponse mapToResponse(Cart cart) {

        List<CartItemResponse> items = cart.getItems()
                .stream()
                .map(item -> {

                    Product product = item.getProduct();

                    BigDecimal price = getProductPrice(product);

                    BigDecimal total = price.multiply(
                            BigDecimal.valueOf(item.getQuantity()));

                    return new CartItemResponse(
                            item.getId(),
                            product.getId(),
                            product.getName(),
                            product.getImageUrl(),
                            product.getSize(),
                            product.getColor(),
                            item.getQuantity(),
                            price,
                            total
                    );
                })
                .toList();

        int totalItems = items.stream()
                .mapToInt(CartItemResponse::quantity)
                .sum();

        BigDecimal totalAmount = items.stream()
                .map(CartItemResponse::total)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new CartResponse(
                cart.getId(),
                cart.getUserEmail(),
                items,
                totalItems,
                totalAmount
        );
    }
}