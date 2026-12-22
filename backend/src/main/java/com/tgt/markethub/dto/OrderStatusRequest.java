package com.tgt.markethub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record OrderStatusRequest(@NotBlank @Pattern(regexp = "NEW|PAID|SHIPPED|DONE|CANCELLED") String status) {
}
