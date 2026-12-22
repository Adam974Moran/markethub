package com.tgt.markethub.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record ProductRequest(
        @NotBlank String sku,
        @NotBlank String name,
        @NotBlank String brand,
        @NotBlank String category,
        @NotNull @Min(0) Long priceCents,
        @NotBlank @Pattern(regexp = "BYN|RUB") String currency,
        @NotNull @Min(0) Integer stock,
        String imageUrl
) {
}
