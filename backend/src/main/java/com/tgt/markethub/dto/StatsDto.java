package com.tgt.markethub.dto;

import java.util.List;

public record StatsDto(
        long productCount,
        long orderCount,
        long revenueCents,
        long lowStockCount,
        List<CategoryCount> byCategory
) {
    public record CategoryCount(String category, long count) {
    }
}
