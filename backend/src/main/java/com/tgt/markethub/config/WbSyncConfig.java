package com.tgt.markethub.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tgt.markethub.wb.LiveWbSyncClient;
import com.tgt.markethub.wb.MockWbSyncClient;
import com.tgt.markethub.wb.WbSyncClient;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * WB sync client selection: WB_LIVE=true → live HTTP client, otherwise mock fixture client
 * (WB_SYNC_MOCK=true is the default).
 */
@Configuration
public class WbSyncConfig {

    @Bean
    public WbSyncClient wbSyncClient(
            ObjectMapper mapper,
            @Value("${wb.sync.mock:true}") boolean mock,
            @Value("${wb.sync.live:false}") boolean live,
            @Value("${wb.sync.url:https://search.wb.ru/exactmatch/ru/common/v5/search}") String url) {
        // WB_LIVE=true forces live; otherwise WB_SYNC_MOCK=true (default) serves the fixture
        return live || !mock ? new LiveWbSyncClient(mapper, url) : new MockWbSyncClient(mapper);
    }
}