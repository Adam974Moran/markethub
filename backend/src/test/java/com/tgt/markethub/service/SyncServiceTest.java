package com.tgt.markethub.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.tgt.markethub.dto.SyncRunDto;
import com.tgt.markethub.dto.SyncRunRequest;
import com.tgt.markethub.entity.Product;
import com.tgt.markethub.entity.SyncRun;
import com.tgt.markethub.repository.ProductRepository;
import com.tgt.markethub.repository.SyncRunRepository;
import com.tgt.markethub.wb.WbProduct;
import com.tgt.markethub.wb.WbProductMapper;
import com.tgt.markethub.wb.WbSyncClient;
import com.tgt.markethub.wb.WbSyncException;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/** SyncService + real SyncWorker with mocked client/repos: RUNNING→OK/FAILED transitions, upsert counts. */
@ExtendWith(MockitoExtension.class)
class SyncServiceTest {

    private static final String QUERY = "кроссовки";

    @Mock SyncRunRepository runRepo;
    @Mock ProductRepository productRepo;
    @Mock WbSyncClient wbClient;

    SyncService service;

    @BeforeEach
    void setUp() {
        SyncWorker worker = new SyncWorker(runRepo, productRepo, wbClient, new WbProductMapper(), QUERY);
        service = new SyncService(runRepo, worker);
    }

    private SyncRun runningRun() {
        SyncRun run = new SyncRun();
        run.setId(1L);
        run.setSource("WB");
        run.setStatus("RUNNING");
        run.setStartedAt(Instant.now());
        run.setUpsertedCount(0);
        return run;
    }

    private List<WbProduct> fixtureProducts(int count) {
        return java.util.stream.LongStream.rangeClosed(1, count)
                .mapToObj(i -> new WbProduct(1000L + i, "Товар " + i, "B" + i, 50000L + i, null, (int) i, null))
                .toList();
    }

    @Test
    void runCreatesRunningSyncRunAndExecutesWorker() {
        when(runRepo.save(any(SyncRun.class))).thenAnswer(inv -> {
            SyncRun r = inv.getArgument(0);
            r.setId(7L);
            return r;
        });
        when(wbClient.search(QUERY, 5)).thenReturn(fixtureProducts(5));
        when(productRepo.findByExternalId(anyString())).thenReturn(Optional.empty());

        SyncRunDto dto = service.run(new SyncRunRequest("WB", 5));

        // 202 payload is the RUNNING snapshot captured before the async work completes
        assertThat(dto.id()).isEqualTo(7L);
        assertThat(dto.source()).isEqualTo("WB");
        assertThat(dto.status()).isEqualTo("RUNNING");
        assertThat(dto.startedAt()).isNotBlank();
        assertThat(dto.finishedAt()).isNull();
        assertThat(dto.upsertedCount()).isZero();
        assertThat(dto.message()).isNull();
        // unit tests call the worker synchronously (no proxy): full RUNNING→OK flow
        verify(wbClient).search(QUERY, 5);
        verify(productRepo, times(5)).save(any(Product.class));
    }

    @Test
    void runDefaultsLimitTo20() {
        when(runRepo.save(any(SyncRun.class))).thenAnswer(inv -> {
            SyncRun r = inv.getArgument(0);
            r.setId(1L);
            return r;
        });
        when(wbClient.search(QUERY, 20)).thenReturn(List.of());

        service.run(new SyncRunRequest("WB", null));

        verify(wbClient).search(QUERY, 20);
    }

    @Test
    void workerUpsertsProductsAndMarksRunOk() {
        SyncRun run = runningRun();
        when(wbClient.search(QUERY, 5)).thenReturn(fixtureProducts(5));
        when(productRepo.findByExternalId(anyString())).thenReturn(Optional.empty());

        new SyncWorker(runRepo, productRepo, wbClient, new WbProductMapper(), QUERY).execute(run, 5);

        assertThat(run.getStatus()).isEqualTo("OK");
        assertThat(run.getUpsertedCount()).isEqualTo(5);
        assertThat(run.getFinishedAt()).isNotNull();
        verify(productRepo, times(5)).save(any(Product.class));
        verify(runRepo).save(run);
    }

    @Test
    void workerUpdatesExistingProductByExternalId() {
        SyncRun run = runningRun();
        WbProduct wp = new WbProduct(1001L, "Товар 1", "B1", 50001L, null, 1, null);
        when(wbClient.search(QUERY, 1)).thenReturn(List.of(wp));
        Product existing = new Product();
        existing.setId(9L);
        existing.setSku("WB-1001");
        existing.setExternalId("1001");
        existing.setSource("WB");
        when(productRepo.findByExternalId("1001")).thenReturn(Optional.of(existing));

        new SyncWorker(runRepo, productRepo, wbClient, new WbProductMapper(), QUERY).execute(run, 1);

        assertThat(run.getStatus()).isEqualTo("OK");
        assertThat(run.getUpsertedCount()).isEqualTo(1);
        verify(productRepo).save(existing); // upsert in place, no duplicate insert
        assertThat(existing.getPriceCents()).isEqualTo(50001L);
    }

    @Test
    void workerMarksRunFailedWithMessageOnClientError() {
        SyncRun run = runningRun();
        when(wbClient.search(eq(QUERY), anyInt())).thenThrow(new WbSyncException("WB search request failed: 504"));

        new SyncWorker(runRepo, productRepo, wbClient, new WbProductMapper(), QUERY).execute(run, 5);

        assertThat(run.getStatus()).isEqualTo("FAILED");
        assertThat(run.getMessage()).contains("WB search request failed: 504");
        assertThat(run.getFinishedAt()).isNotNull();
        verify(runRepo).save(run);
    }
}