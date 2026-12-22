package com.tgt.markethub.dto;

public record OrderItemDto(long productId, String name, int qty, long priceCents) {
}
