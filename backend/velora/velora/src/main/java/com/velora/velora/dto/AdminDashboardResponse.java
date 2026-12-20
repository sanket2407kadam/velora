
package com.velora.velora.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record AdminDashboardResponse(
        BigDecimal totalRevenue,
        long totalOrders,
        long totalCustomers,
        long productsSold,
        BigDecimal weeklyRevenue,
        BigDecimal weeklyChange,
        List<DailySales> weeklySales,
        OrderStatusSummary orderStatuses,
        List<RecentOrder> recentOrders,
        List<TopProduct> topProducts,
        List<InventoryAlert> inventoryAlerts
) {
    public record DailySales(
            String day,
            BigDecimal revenue,
            long orders,
            int height
    ) {}

    public record OrderStatusSummary(
            long delivered,
            long processing,
            long shipped,
            long pending
    ) {}

    public record RecentOrder(
            Long id,
            String customer,
            String initials,
            String product,
            LocalDateTime date,
            BigDecimal amount,
            String status
    ) {}

    public record TopProduct(
            Long productId,
            String name,
            String category,
            BigDecimal price,
            long sold,
            String image
    ) {}

    public record InventoryAlert(
            Long id,
            String name,
            int stock,
            String image
    ) {}
}
