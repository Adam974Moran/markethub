package com.tgt.markethub.service;

import com.tgt.markethub.entity.Product;
import com.tgt.markethub.entity.SyncRun;
import com.tgt.markethub.repository.ProductRepository;
import com.tgt.markethub.repository.SyncRunRepository;
import com.tgt.markethub.wb.WbProduct;
import com.tgt.markethub.wb.WbProductMapper;
import com.tgt.markethub.wb.WbSyncClient;
import java.time.Instant;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Async WB sync worker: fetch products via {@link WbSyncClient}, upsert by externalId,
 * then finalize the SyncRun (OK + upsertedCount, or FAILED + message).
 */
@Component
public class SyncWorker {

    private final SyncRunRepository runRepo;
    private final ProductRepository productRepo;
    private final WbSyncClient wbClient;
    private final WbProductMapper mapper;
    private final String query;

    public SyncWorker(SyncRunRepository runRepo, ProductRepository productRepo,
            WbSyncClient wbClient, WbProductMapper mapper,
            @Value("${wb.sync.query:кроссовки}") String query) {
        this.runRepo = runRepo;
        this.productRepo = productRepo;
        this.wbClient = wbClient;
        this.mapper = mapper;
        this.query = query;
    }

    @Async
    @Transactional
    public void execute(SyncRun run, int limit) {
        int upserted = 0;
        try {
            List<WbProduct> products = wbClient.search(query, limit);
            for (WbProduct wp : products) {
                String externalId = String.valueOf(wp.id());
                Product existing = productRepo.findByExternalId(externalId).orElse(null);
                if (existing == null) {
                    productRepo.save(mapper.map(wp, query));
                } else {
                    mapper.update(existing, wp, query);
                    productRepo.save(existing);
                }
                upserted++;
            }
            run.setStatus("OK");
            run.setMessage(null);
        } catch (Exception e) {
            run.setStatus("FAILED");
            run.setMessage(e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage());
        } finally {
            run.setUpsertedCount(upserted);
            run.setFinishedAt(Instant.now());
            runRepo.save(run);
        }
    }
}