
package com.velora.velora.service;

import com.velora.velora.dto.AdminDashboardResponse;
import com.velora.velora.entity.Order;
import com.velora.velora.entity.OrderItem;
import com.velora.velora.entity.OrderStatus;
import com.velora.velora.entity.Product;
import com.velora.velora.repository.OrderRepository;
import com.velora.velora.repository.ProductRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.TextStyle;
import java.util.*;

@Service
public class AdminDashboardService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public AdminDashboardService(
            OrderRepository orderRepository,
            ProductRepository productRepository
    ) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboard() {

        List<Order> orders =
                orderRepository.findAllByOrderByOrderDateDesc();

        List<Product> allProducts = productRepository.findAll();

        BigDecimal totalRevenue = BigDecimal.ZERO;
        long totalOrders = orders.size();
        long productsSold = 0;

        Set<String> customers = new HashSet<>();

        Map<OrderStatus, Long> statusCounts = new EnumMap<>(OrderStatus.class);

        Map<Long, ProductStats> productStats = new HashMap<>();
        Map<Long, Product> productCache = new HashMap<>();

        for (OrderStatus status : OrderStatus.values()) {
            statusCounts.put(status, 0L);
        }

        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.minusDays(6);
        LocalDate previousWeekStart = today.minusDays(13);

        BigDecimal weeklyRevenue = BigDecimal.ZERO;
        BigDecimal previousWeekRevenue = BigDecimal.ZERO;

        Map<LocalDate, DailyStats> dailyStats = new LinkedHashMap<>();

        for (int i = 0; i < 7; i++) {
            dailyStats.put(weekStart.plusDays(i), new DailyStats());
        }

        for (Order order : orders) {

            OrderStatus status = order.getStatus();

            if (status != null) {
                statusCounts.merge(status, 1L, Long::sum);
            }

            if (order.getUserEmail() != null) {
                customers.add(order.getUserEmail().toLowerCase());
            }

            boolean cancelled = status == OrderStatus.CANCELLED;

            if (cancelled) {
                continue;
            }

            BigDecimal orderAmount = order.getTotalAmount() != null
                    ? order.getTotalAmount()
                    : BigDecimal.ZERO;

            totalRevenue = totalRevenue.add(orderAmount);

            LocalDateTime orderDateTime = order.getOrderDate();

            if (orderDateTime != null) {

                LocalDate orderDate = orderDateTime.toLocalDate();

                if (!orderDate.isBefore(weekStart)
                        && !orderDate.isAfter(today)) {

                    weeklyRevenue = weeklyRevenue.add(orderAmount);

                    DailyStats daily = dailyStats.get(orderDate);

                    if (daily != null) {
                        daily.revenue = daily.revenue.add(orderAmount);
                        daily.orders++;
                    }

                } else if (!orderDate.isBefore(previousWeekStart)
                        && orderDate.isBefore(weekStart)) {

                    previousWeekRevenue =
                            previousWeekRevenue.add(orderAmount);
                }
            }

            if (order.getItems() == null) {
                continue;
            }

            for (OrderItem item : order.getItems()) {

                int quantity = item.getQuantity();
                productsSold += quantity;

                Long productId = item.getProductId();

                Product product = null;

                if (productId != null) {
                    product = productCache.get(productId);

                    if (product == null) {
                        product = productRepository
                                .findById(productId)
                                .orElse(null);

                        if (product != null) {
                            productCache.put(productId, product);
                        }
                    }
                }

                String name = product != null
                        ? product.getName()
                        : item.getName();

                String category = product != null
                        && product.getCategory() != null
                        ? formatCategory(product.getCategory().name())
                        : "Other";

                String image = product != null
                        ? product.getImageUrl()
                        : item.getImageUrl();

                BigDecimal itemRevenue = item.getTotal() != null
                        ? item.getTotal()
                        : BigDecimal.ZERO;

                ProductStats stats = productStats.get(productId);

                if (stats == null) {
                    stats = new ProductStats(
                            productId,
                            name,
                            category,
                            product != null && product.getPrice() != null
                                    ? product.getPrice()
                                    : item.getPrice(),
                            image
                    );

                    productStats.put(productId, stats);
                }

                stats.sold += quantity;
                stats.revenue = stats.revenue.add(itemRevenue);
            }
        }

        long totalCustomers = customers.size();

        BigDecimal weeklyChange = BigDecimal.ZERO;

        if (previousWeekRevenue.compareTo(BigDecimal.ZERO) > 0) {
            weeklyChange = weeklyRevenue
                    .subtract(previousWeekRevenue)
                    .multiply(BigDecimal.valueOf(100))
                    .divide(previousWeekRevenue, 1,
                            java.math.RoundingMode.HALF_UP);
        } else if (weeklyRevenue.compareTo(BigDecimal.ZERO) > 0) {
            weeklyChange = BigDecimal.valueOf(100);
        }

        List<AdminDashboardResponse.DailySales> weeklySales =
                new ArrayList<>();

        BigDecimal maxRevenue = BigDecimal.ZERO;

        for (DailyStats stats : dailyStats.values()) {
            if (stats.revenue.compareTo(maxRevenue) > 0) {
                maxRevenue = stats.revenue;
            }
        }

        for (Map.Entry<LocalDate, DailyStats> entry
                : dailyStats.entrySet()) {

            LocalDate date = entry.getKey();
            DailyStats stats = entry.getValue();

            int height = maxRevenue.compareTo(BigDecimal.ZERO) > 0
                    ? stats.revenue.multiply(BigDecimal.valueOf(100))
                    .divide(maxRevenue, 0,
                            java.math.RoundingMode.HALF_UP)
                    .intValue()
                    : 0;

            String day = date.getDayOfWeek()
                    .getDisplayName(
                            TextStyle.SHORT,
                            Locale.ENGLISH
                    );

            weeklySales.add(
                    new AdminDashboardResponse.DailySales(
                            day,
                            stats.revenue,
                            stats.orders,
                            height
                    )
            );
        }

        AdminDashboardResponse.OrderStatusSummary orderStatuses =
                new AdminDashboardResponse.OrderStatusSummary(
                        statusCounts.getOrDefault(
                                OrderStatus.DELIVERED, 0L),
                        statusCounts.getOrDefault(
                                OrderStatus.CONFIRMED, 0L),
                        statusCounts.getOrDefault(
                                OrderStatus.SHIPPED, 0L)
                                + statusCounts.getOrDefault(
                                OrderStatus.OUT_FOR_DELIVERY, 0L),
                        statusCounts.getOrDefault(
                                OrderStatus.PENDING, 0L)
                );

        List<AdminDashboardResponse.RecentOrder> recentOrders =
                orders.stream()
                        .limit(5)
                        .map(this::mapRecentOrder)
                        .toList();

        List<AdminDashboardResponse.TopProduct> topProducts =
                productStats.values()
                        .stream()
                        .sorted(
                                Comparator.comparingLong(
                                        (ProductStats p) -> p.sold
                                ).reversed()
                        )
                        .limit(3)
                        .map(p ->
                                new AdminDashboardResponse.TopProduct(
                                        p.productId,
                                        p.name,
                                        p.category,
                                        p.price,
                                        p.sold,
                                        p.image
                                )
                        )
                        .toList();

        List<AdminDashboardResponse.InventoryAlert> inventoryAlerts =
                allProducts.stream()
                        .filter(p -> Boolean.TRUE.equals(p.getActive()))
                        .filter(p -> p.getStock() <= 10)
                        .sorted(Comparator.comparingInt(Product::getStock))
                        .limit(5)
                        .map(p ->
                                new AdminDashboardResponse.InventoryAlert(
                                        p.getId(),
                                        p.getName(),
                                        p.getStock(),
                                        p.getImageUrl()
                                )
                        )
                        .toList();

        return new AdminDashboardResponse(
                totalRevenue,
                totalOrders,
                totalCustomers,
                productsSold,
                weeklyRevenue,
                weeklyChange,
                weeklySales,
                orderStatuses,
                recentOrders,
                topProducts,
                inventoryAlerts
        );
    }

    private AdminDashboardResponse.RecentOrder mapRecentOrder(
            Order order
    ) {

        String customer = order.getFullName() != null
                ? order.getFullName()
                : order.getUserEmail();

        if (customer == null) {
            customer = "Customer";
        }

        String initials = Arrays.stream(customer.trim().split("\\s+"))
                .filter(s -> !s.isBlank())
                .limit(2)
                .map(s -> s.substring(0, 1).toUpperCase())
                .reduce("", String::concat);

        String productName = "No products";

        if (order.getItems() != null && !order.getItems().isEmpty()) {
            OrderItem first = order.getItems().get(0);
            productName = first.getName();

            if (order.getItems().size() > 1) {
                productName += " + "
                        + (order.getItems().size() - 1)
                        + " more";
            }
        }

        return new AdminDashboardResponse.RecentOrder(
                order.getId(),
                customer,
                initials,
                productName,
                order.getOrderDate(),
                order.getTotalAmount(),
                order.getStatus() != null
                        ? order.getStatus().name()
                        : "PENDING"
        );
    }

    private String formatCategory(String category) {
        String value = category.replace("_", " ").toLowerCase();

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

    private static class DailyStats {
        BigDecimal revenue = BigDecimal.ZERO;
        long orders = 0;
    }

    private static class ProductStats {
        Long productId;
        String name;
        String category;
        BigDecimal price;
        String image;
        long sold = 0;
        BigDecimal revenue = BigDecimal.ZERO;

        ProductStats(
                Long productId,
                String name,
                String category,
                BigDecimal price,
                String image
        ) {
            this.productId = productId;
            this.name = name;
            this.category = category;
            this.price = price;
            this.image = image;
        }
    }
}
