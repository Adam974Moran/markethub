package com.tgt.markethub.service;

import com.tgt.markethub.dto.OrderDto;
import com.tgt.markethub.dto.OrderItemDto;
import com.tgt.markethub.dto.ProductDto;
import com.tgt.markethub.dto.SyncRunDto;
import com.tgt.markethub.entity.Order;
import com.tgt.markethub.entity.OrderItem;
import com.tgt.markethub.entity.Product;
import com.tgt.markethub.entity.SyncRun;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;

public final class Mappers {
    private static final DateTimeFormatter ISO = DateTimeFormatter.ISO_INSTANT;

    private Mappers() {
    }

    public static ProductDto toDto(Product p) {
        return new ProductDto(p.getId(), p.getSku(), p.getName(), p.getBrand(), p.getCategory(),
                p.getPriceCents(), p.getCurrency(), p.getStock(), p.getImageUrl(), p.getSource(),
                p.getExternalId(), ISO.format(p.getUpdatedAt().atZone(ZoneOffset.UTC)));
    }

    public static OrderItemDto toItemDto(OrderItem i) {
        return new OrderItemDto(i.getProductId(), i.getName(), i.getQty(), i.getPriceCents());
    }

    public static OrderDto toDto(Order o) {
        return new OrderDto(o.getId(), o.getNumber(), o.getStatus(), o.getCustomerName(),
                o.getTotalCents(), ISO.format(o.getCreatedAt().atZone(ZoneOffset.UTC)),
                o.getItems().stream().map(Mappers::toItemDto).toList());
    }

    public static SyncRunDto toDto(SyncRun r) {
        return new SyncRunDto(r.getId(), r.getSource(), r.getStatus(),
                ISO.format(r.getStartedAt().atZone(ZoneOffset.UTC)),
                r.getFinishedAt() == null ? null : ISO.format(r.getFinishedAt().atZone(ZoneOffset.UTC)),
                r.getUpsertedCount(), r.getMessage());
    }
}
