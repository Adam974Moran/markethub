package com.tgt.markethub.dto;

import java.util.List;

public record OrderDto(
        long id,
        String number,
        String status,
        String customerName,
        long totalCents,
        String createdAt,
        List<OrderItemDto> items
) {
}
