package com.tgt.markethub.wb;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * WB search API product shape (subset of fields used by MarketHub).
 * Prices are in kopecks: salePriceU preferred, priceU fallback.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record WbProduct(
        long id,
        String name,
        String brand,
        Long salePriceU,
        Long priceU,
        Integer qty,
        String imageUrl
) {
}