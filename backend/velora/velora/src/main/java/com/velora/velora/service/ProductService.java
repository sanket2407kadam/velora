package com.velora.velora.service;

import com.velora.velora.dto.ProductRequest;
import com.velora.velora.dto.ProductResponse;
import com.velora.velora.entity.Category;
import com.velora.velora.entity.Product;
import com.velora.velora.repository.ProductRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(
            ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    // ADMIN - Update Inventory Stock
    @Transactional
    public ProductResponse updateStock(
            Long id,
            Integer stock) {

        if (stock == null || stock < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Stock cannot be negative"
            );
        }

        Product product = findProduct(id);

        product.setStock(stock);

        return mapToResponse(
                productRepository.save(product)
        );
    }
    // ADMIN - Create Product
    @Transactional
    public ProductResponse addProduct(
            ProductRequest request) {

        Product product = new Product();

        applyRequest(product, request);

        return mapToResponse(
                productRepository.save(product)
        );
    }

    // ADMIN - Get All Products
    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProducts() {

        return productRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ADMIN - Get Product By ID
    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long id) {

        return mapToResponse(findProduct(id));
    }

    // PUBLIC - Get Active Products
    @Transactional(readOnly = true)
    public List<ProductResponse> getActiveProducts() {

        return productRepository.findByActiveTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // PUBLIC - Get Active Product By ID
    @Transactional(readOnly = true)
    public ProductResponse getActiveProductById(
            Long id) {

        Product product = productRepository
                .findByIdAndActiveTrue(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product not found"
                        )
                );

        return mapToResponse(product);
    }

    // PUBLIC - Get Products By Category
    @Transactional(readOnly = true)
    public List<ProductResponse> getProductsByCategory(
            Category category) {

        return productRepository
                .findByCategoryAndActiveTrue(category)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ADMIN - Update Product
    @Transactional
    public ProductResponse updateProduct(
            Long id,
            ProductRequest request) {

        Product product = findProduct(id);

        applyRequest(product, request);

        return mapToResponse(
                productRepository.save(product)
        );
    }

    // ADMIN - Delete Product
    @Transactional
    public void deleteProduct(Long id) {

        Product product = findProduct(id);

        productRepository.delete(product);
    }

    // Find Product
    private Product findProduct(Long id) {

        return productRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product not found"
                        )
                );
    }
    @Transactional(readOnly = true)
    public List<ProductResponse> searchProducts(String name) {
        return productRepository
                .findByNameContainingIgnoreCaseAndActiveTrue(name)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }
    // Apply Request Data
    private void applyRequest(
            Product product,
            ProductRequest request) {

        if (request.getDiscountPrice() != null
                && request.getPrice() != null
                && request.getDiscountPrice()
                .compareTo(request.getPrice()) > 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Discount price cannot exceed original price"
            );
        }

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setCategory(request.getCategory());
        product.setPrice(request.getPrice());
        product.setDiscountPrice(request.getDiscountPrice());
        product.setSize(request.getSize());
        product.setColor(request.getColor());
        product.setStock(request.getStock());
        product.setImageUrl(request.getImageUrl());

        product.setActive(
                request.getActive() == null
                        ? true
                        : request.getActive()
        );
    }

    // Convert Entity To Response
    private ProductResponse mapToResponse(
            Product product) {

        ProductResponse response =
                new ProductResponse();

        response.setId(product.getId());
        response.setName(product.getName());
        response.setDescription(product.getDescription());
        response.setCategory(product.getCategory());
        response.setPrice(product.getPrice());
        response.setDiscountPrice(product.getDiscountPrice());
        response.setSize(product.getSize());
        response.setColor(product.getColor());
        response.setStock(product.getStock());
        response.setImageUrl(product.getImageUrl());
        response.setActive(product.getActive());
        response.setCreatedAt(product.getCreatedAt());

        return response;
    }
}