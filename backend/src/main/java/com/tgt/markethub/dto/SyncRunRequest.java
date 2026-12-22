package com.tgt.markethub.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;

public record SyncRunRequest(
        @Pattern(regexp = "WB") String source,
        @Min(1) Integer limit
) {
}
