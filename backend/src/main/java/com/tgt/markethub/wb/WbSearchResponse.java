package com.tgt.markethub.wb;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

/**
 * WB search endpoint response envelope: {@code https://search.wb.ru/exactmatch/ru/common/v5/search}.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record WbSearchResponse(
        boolean result,
        Data data
) {
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Data(
            List<WbProduct> products
    ) {
    }
}