package com.tgt.markethub.wb;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tgt.markethub.entity.Product;
import java.io.InputStream;
import java.util.List;
import org.junit.jupiter.api.Test;

/** Fixture-pinned mapping test: wb-search-fixture.json → expected Products (§3 WB mapping). */
class WbProductMapperTest {

    private static final String QUERY = "кроссовки";

    private final WbProductMapper mapper = new WbProductMapper();
    private final ObjectMapper objectMapper = new ObjectMapper();

    private List<WbProduct> loadFixtureProducts() throws Exception {
        try (InputStream in = getClass().getResourceAsStream("/wb-search-fixture.json")) {
            assertThat(in).as("fixture on classpath (src/main/resources)").isNotNull();
            WbSearchResponse response = objectMapper.readValue(in, WbSearchResponse.class);
            assertThat(response.result()).isTrue();
            assertThat(response.data()).isNotNull();
            return response.data().products();
        }
    }

    @Test
    void fixturePinsFiveWbShapedProducts() throws Exception {
        assertThat(loadFixtureProducts()).hasSize(5);
    }

    @Test
    void mapsFixtureProductsPerContract() throws Exception {
        List<Product> mapped = loadFixtureProducts().stream()
                .map(wp -> mapper.map(wp, QUERY))
                .toList();

        // Product 1: salePriceU preferred over priceU, qty → stock, imageUrl best-effort present
        Product p1 = mapped.get(0);
        assertThat(p1.getName()).isEqualTo("Кроссовки KELME Grand 3 мужские");
        assertThat(p1.getBrand()).isEqualTo("KELME");
        assertThat(p1.getPriceCents()).isEqualTo(349900);
        assertThat(p1.getCurrency()).isEqualTo("RUB");
        assertThat(p1.getExternalId()).isEqualTo("179439256");
        assertThat(p1.getSource()).isEqualTo("WB");
        assertThat(p1.getCategory()).isEqualTo(QUERY);
        assertThat(p1.getSku()).isEqualTo("WB-179439256");
        assertThat(p1.getStock()).isEqualTo(12);
        assertThat(p1.getImageUrl()).startsWith("https://basket-");
        assertThat(p1.getUpdatedAt()).isNotNull();

        // Product 2: no imageUrl in payload → null (best-effort)
        assertThat(mapped.get(1).getImageUrl()).isNull();
        assertThat(mapped.get(1).getPriceCents()).isEqualTo(429900);

        // Product 3: salePriceU absent → priceU fallback
        assertThat(mapped.get(2).getPriceCents()).isEqualTo(299900);
        assertThat(mapped.get(2).getStock()).isEqualTo(40);

        // Product 4: no prices, no qty → priceCents 0, stock 0, imageUrl null
        Product p4 = mapped.get(3);
        assertThat(p4.getPriceCents()).isZero();
        assertThat(p4.getStock()).isZero();
        assertThat(p4.getImageUrl()).isNull();

        // Product 5: salePriceU preferred
        assertThat(mapped.get(4).getPriceCents()).isEqualTo(899900);
        assertThat(mapped.get(4).getExternalId()).isEqualTo("190366866");
    }

    @Test
    void updateKeepsIdentityFieldsAndRefreshesMappedFields() throws Exception {
        WbProduct wp = loadFixtureProducts().get(0);
        Product existing = mapper.map(wp, QUERY);
        existing.setId(42L);

        mapper.update(existing, wp, QUERY);

        assertThat(existing.getId()).isEqualTo(42L);
        assertThat(existing.getExternalId()).isEqualTo("179439256");
        assertThat(existing.getSource()).isEqualTo("WB");
        assertThat(existing.getPriceCents()).isEqualTo(349900);
        assertThat(existing.getCategory()).isEqualTo(QUERY);
    }
}