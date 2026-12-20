package com.velora.velora.dto;

import java.math.BigDecimal;
import java.util.List;

public record AnalyticsResponse(
        BigDecimal totalRevenue,
        long totalOrders,
        long totalCustomers,
        BigDecimal averageOrderValue,
        List<DailySales> sales,
        List<CategorySales> categories,
        List<TopProduct> topProducts
) {
    public record DailySales(
            String label,
            BigDecimal revenue,
            long orders
    ) {}

    public record CategorySales(
            String category,
            BigDecimal revenue,
            long quantity
    ) {}

    public record TopProduct(
            Long productId,
            String name,
            String category,
            String image,
            long quantity,
            BigDecimal revenue
    ) {}
}