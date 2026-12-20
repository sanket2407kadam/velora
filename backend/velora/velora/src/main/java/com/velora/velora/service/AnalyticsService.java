
package com.velora.velora.service;

import com.velora.velora.dto.AnalyticsResponse;
import com.velora.velora.entity.Category;
import com.velora.velora.entity.Order;
import com.velora.velora.entity.OrderItem;
import com.velora.velora.entity.OrderStatus;
import com.velora.velora.entity.Product;
import com.velora.velora.repository.OrderRepository;
import com.velora.velora.repository.ProductRepository;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class AnalyticsService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public AnalyticsService(
            OrderRepository orderRepository,
            ProductRepository productRepository
    ) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    public AnalyticsResponse getAnalytics(String range) {

        LocalDate today = LocalDate.now();
        LocalDate startDate;

        switch (range.toLowerCase()) {
            case "week" -> startDate = today.minusDays(6);
            case "month" -> startDate = today.minusMonths(5).withDayOfMonth(1);
            case "year" -> startDate = today.withDayOfYear(1);
            default -> throw new IllegalArgumentException(
                    "Invalid range. Use week, month or year."
            );
        }

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = today.plusDays(1).atStartOfDay();

        List<Order> orders = orderRepository.findAllByOrderByOrderDateDesc()
                .stream()
                .filter(order ->
                        order.getOrderDate() != null
                                && !order.getOrderDate().isBefore(start)
                                && order.getOrderDate().isBefore(end)
                                && order.getStatus() != OrderStatus.CANCELLED
                )
                .toList();

        BigDecimal totalRevenue = BigDecimal.ZERO;

        Set<String> customers = new HashSet<>();

        Map<String, BigDecimal> dailyRevenue = new LinkedHashMap<>();
        Map<String, Long> dailyOrders = new LinkedHashMap<>();

        Map<Category, BigDecimal> categoryRevenue =
                new EnumMap<>(Category.class);

        Map<Category, Long> categoryQuantity =
                new EnumMap<>(Category.class);

        Map<Long, ProductStats> productStats = new HashMap<>();

        initializeDateLabels(
                range,
                startDate,
                today,
                dailyRevenue,
                dailyOrders
        );

        // Product lookup cache to avoid repeatedly querying same product.
        Map<Long, Product> productCache = new HashMap<>();

        for (Order order : orders) {

            BigDecimal orderTotal = order.getTotalAmount() != null
                    ? order.getTotalAmount()
                    : BigDecimal.ZERO;

            totalRevenue = totalRevenue.add(orderTotal);

            if (order.getUserEmail() != null) {
                customers.add(order.getUserEmail().toLowerCase());
            }

            String dateLabel = getDateLabel(order.getOrderDate(), range);

            dailyRevenue.merge(
                    dateLabel,
                    orderTotal,
                    BigDecimal::add
            );

            dailyOrders.merge(dateLabel, 1L, Long::sum);

            for (OrderItem item : order.getItems()) {

                long quantity = item.getQuantity();

                BigDecimal itemTotal = item.getTotal() != null
                        ? item.getTotal()
                        : BigDecimal.ZERO;

                Long productId = item.getProductId();

                Product product = null;

                if (productId != null) {
                    if (!productCache.containsKey(productId)) {
                        productRepository.findById(productId)
                                .ifPresent(p -> productCache.put(productId, p));
                    }

                    product = productCache.get(productId);
                }

                Category category = product != null
                        ? product.getCategory()
                        : null;

                if (category != null) {

                    categoryRevenue.merge(
                            category,
                            itemTotal,
                            BigDecimal::add
                    );

                    categoryQuantity.merge(
                            category,
                            quantity,
                            Long::sum
                    );
                }
                String productCategory = category != null
                        ? category.name()
                        : "OTHER";

                String productImage = product != null
                        ? product.getImageUrl()
                        : null;

                ProductStats stats = productStats.get(productId);

                if (stats == null) {
                    stats = new ProductStats(
                            productId,
                            item.getName(),
                            productCategory,
                            productImage
                    );

                    productStats.put(productId, stats);
                }

                stats.quantity += quantity;
                stats.revenue = stats.revenue.add(itemTotal);

                stats.quantity += quantity;
                stats.revenue = stats.revenue.add(itemTotal);
            }
        }

        // Daily / Monthly sales chart data
        List<AnalyticsResponse.DailySales> sales =
                dailyRevenue.entrySet()
                        .stream()
                        .map(entry -> new AnalyticsResponse.DailySales(
                                entry.getKey(),
                                entry.getValue(),
                                dailyOrders.getOrDefault(entry.getKey(), 0L)
                        ))
                        .toList();

        // Category sales
        List<AnalyticsResponse.CategorySales> categories =
                categoryRevenue.entrySet()
                        .stream()
                        .map(entry -> new AnalyticsResponse.CategorySales(
                                formatCategory(entry.getKey()),
                                entry.getValue(),
                                categoryQuantity.getOrDefault(
                                        entry.getKey(),
                                        0L
                                )
                        ))
                        .sorted(
                                Comparator.comparing(
                                        AnalyticsResponse.CategorySales::revenue
                                ).reversed()
                        )
                        .toList();

        // Top 5 selling products
        List<AnalyticsResponse.TopProduct> topProducts =
                productStats.values()
                        .stream()
                        .sorted(
                                Comparator.comparingLong(
                                        (ProductStats p) -> p.quantity
                                ).reversed()
                        )
                        .limit(5)
                        .map(p -> new AnalyticsResponse.TopProduct(
                                p.productId,
                                p.name,
                                p.category,
                                p.image,
                                p.quantity,
                                p.revenue
                        ))
                        .toList();

        BigDecimal averageOrderValue = orders.isEmpty()
                ? BigDecimal.ZERO
                : totalRevenue.divide(
                BigDecimal.valueOf(orders.size()),
                2,
                RoundingMode.HALF_UP
        );

        return new AnalyticsResponse(
                totalRevenue,
                orders.size(),
                customers.size(),
                averageOrderValue,
                sales,
                categories,
                topProducts
        );
    }

    private void initializeDateLabels(
            String range,
            LocalDate startDate,
            LocalDate today,
            Map<String, BigDecimal> revenue,
            Map<String, Long> orders
    ) {

        if (range.equalsIgnoreCase("week")) {

            DateTimeFormatter formatter =
                    DateTimeFormatter.ofPattern("EEE");

            for (LocalDate date = startDate;
                 !date.isAfter(today);
                 date = date.plusDays(1)) {

                String label = date.format(formatter);

                revenue.put(label, BigDecimal.ZERO);
                orders.put(label, 0L);
            }

        } else if (range.equalsIgnoreCase("month")) {

            DateTimeFormatter formatter =
                    DateTimeFormatter.ofPattern("MMM");

            for (LocalDate date = startDate.withDayOfMonth(1);
                 !date.isAfter(today);
                 date = date.plusMonths(1)) {

                String label = date.format(formatter);

                revenue.put(label, BigDecimal.ZERO);
                orders.put(label, 0L);
            }

        } else {

            DateTimeFormatter formatter =
                    DateTimeFormatter.ofPattern("MMM");

            for (int month = 1;
                 month <= today.getMonthValue();
                 month++) {

                String label = LocalDate.of(
                        today.getYear(),
                        month,
                        1
                ).format(formatter);

                revenue.put(label, BigDecimal.ZERO);
                orders.put(label, 0L);
            }
        }
    }

    private String getDateLabel(
            LocalDateTime date,
            String range
    ) {

        if (range.equalsIgnoreCase("week")) {
            return date.format(
                    DateTimeFormatter.ofPattern("EEE")
            );
        }

        return date.format(
                DateTimeFormatter.ofPattern("MMM")
        );
    }

    // Correct Java string formatting - no lambda in replaceAll().
    private String formatCategory(Category category) {

        String value = category.name()
                .replace("_", " ")
                .toLowerCase();

        StringBuilder result = new StringBuilder();

        for (String word : value.split(" ")) {

            if (!word.isEmpty()) {

                result.append(
                        Character.toUpperCase(word.charAt(0))
                );

                result.append(word.substring(1));
                result.append(" ");
            }
        }

        return result.toString().trim();
    }

    private static class ProductStats {

        private final Long productId;
        private final String name;
        private final String category;
        private final String image;

        private long quantity;
        private BigDecimal revenue = BigDecimal.ZERO;

        private ProductStats(
                Long productId,
                String name,
                String category,
                String image
        ) {
            this.productId = productId;
            this.name = name;
            this.category = category;
            this.image = image;
        }
    }
}
