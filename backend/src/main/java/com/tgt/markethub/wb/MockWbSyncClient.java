package com.tgt.markethub.wb;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;

/**
 * Mock WB client: serves {@code wb-search-fixture.json} from the main classpath
 * (must live in src/main/resources — this client runs at runtime when WB_SYNC_MOCK=true).
 */
public class MockWbSyncClient implements WbSyncClient {

    private static final String FIXTURE = "/wb-search-fixture.json";

    private final List<WbProduct> products;

    public MockWbSyncClient(ObjectMapper mapper) {
        try (InputStream in = MockWbSyncClient.class.getResourceAsStream(FIXTURE)) {
            if (in == null) {
                throw new IllegalStateException("WB fixture not found on classpath: " + FIXTURE);
            }
            WbSearchResponse response = mapper.readValue(in, WbSearchResponse.class);
            products = response.data() == null || response.data().products() == null
                    ? List.of()
                    : List.copyOf(response.data().products());
        } catch (IOException e) {
            throw new IllegalStateException("Failed to load WB fixture " + FIXTURE, e);
        }
    }

    @Override
    public List<WbProduct> search(String query, int limit) {
        return products.stream().limit(limit).toList();
    }
}