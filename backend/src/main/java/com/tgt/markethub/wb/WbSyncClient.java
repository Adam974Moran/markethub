package com.tgt.markethub.wb;

import java.util.List;

/**
 * Wildberries product search client. Implementations: {@link MockWbSyncClient} (fixture, default)
 * and {@link LiveWbSyncClient} (real HTTP, WB_LIVE=true).
 */
public interface WbSyncClient {

    /**
     * Search WB products for the given query term.
     *
     * @param query search term (also used as product category on upsert)
     * @param limit maximum number of products to return
     * @return mapped WB products, at most {@code limit} items
     */
    List<WbProduct> search(String query, int limit);
}