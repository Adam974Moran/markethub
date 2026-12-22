package com.tgt.markethub.dto;

public record ProductDto(
        long id,
        String sku,
        String name,
        String brand,
        String category,
        long priceCents,
        String currency,
        int stock,
        String imageUrl,
        String source,
        String externalId,
        String updatedAt
) {
}
