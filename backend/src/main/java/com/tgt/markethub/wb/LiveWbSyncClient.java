package com.tgt.markethub.wb;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Duration;
import java.util.List;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/**
 * Live WB client: Spring RestClient against the WB search endpoint (§3), 5s timeouts.
 * Transport/shape errors are wrapped in {@link WbSyncException} → SyncRun FAILED with message.
 */
public class LiveWbSyncClient implements WbSyncClient {

    private static final Duration TIMEOUT = Duration.ofSeconds(5);

    private final RestClient restClient;
    private final ObjectMapper mapper;

    public LiveWbSyncClient(ObjectMapper mapper, String baseUrl) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(TIMEOUT);
        factory.setReadTimeout(TIMEOUT);
        this.restClient = RestClient.builder()
                .requestFactory(factory)
                .baseUrl(baseUrl)
                .messageConverters(converters -> converters.add(new MappingJackson2HttpMessageConverter(mapper)))
                .build();
        this.mapper = mapper;
    }

    @Override
    public List<WbProduct> search(String query, int limit) {
        WbSearchResponse response;
        try {
            response = restClient.get()
                    .uri(builder -> builder
                            .queryParam("query", query)
                            .queryParam("dest", "-1257786")
                            .build())
                    .retrieve()
                    .body(WbSearchResponse.class);
        } catch (RestClientException e) {
            throw new WbSyncException("WB search request failed: " + e.getMessage(), e);
        }
        if (response == null || response.data() == null || response.data().products() == null) {
            return List.of();
        }
        return response.data().products().stream().limit(limit).toList();
    }
}