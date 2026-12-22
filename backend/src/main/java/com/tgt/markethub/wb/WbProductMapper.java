package com.tgt.markethub.wb;

import com.tgt.markethub.entity.Product;
import java.time.Instant;
import org.springframework.stereotype.Component;

/**
 * Maps WB search products to MarketHub {@link Product} entities per §3 WB sync mapping:
 * name→name, brand→brand, salePriceU||priceU→priceCents (kopecks), currency=RUB,
 * id→externalId, source=WB, category from query term, imageUrl best-effort (nullable).
 */
@Component
public class WbProductMapper {

    /** Full mapping for a new product (insert path). */
    public Product map(WbProduct wp, String queryTerm) {
        Product product = new Product();
        apply(product, wp, queryTerm);
        product.setSku("WB-" + wp.id());
        product.setExternalId(String.valueOf(wp.id()));
        product.setSource("WB");
        return product;
    }

    /** Update an existing product in place (upsert by externalId path); sku/externalId/source kept. */
    public void update(Product target, WbProduct wp, String queryTerm) {
        apply(target, wp, queryTerm);
    }

    private void apply(Product product, WbProduct wp, String queryTerm) {
        product.setName(wp.name());
        product.setBrand(wp.brand());
        product.setPriceCents(priceCents(wp));
        product.setCurrency("RUB");
        product.setCategory(queryTerm);
        product.setImageUrl(wp.imageUrl());
        product.setStock(wp.qty() == null ? 0 : wp.qty());
        product.setUpdatedAt(Instant.now());
    }

    private long priceCents(WbProduct wp) {
        if (wp.salePriceU() != null) {
            return wp.salePriceU();
        }
        if (wp.priceU() != null) {
            return wp.priceU();
        }
        return 0L;
    }
}