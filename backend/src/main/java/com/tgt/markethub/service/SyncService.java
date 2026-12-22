package com.tgt.markethub.service;

import com.tgt.markethub.dto.SyncRunDto;
import com.tgt.markethub.dto.SyncRunRequest;
import com.tgt.markethub.entity.SyncRun;
import com.tgt.markethub.repository.SyncRunRepository;
import java.time.Instant;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SyncService {

    private static final int DEFAULT_LIMIT = 20;

    private final SyncRunRepository repo;
    private final SyncWorker worker;

    public SyncService(SyncRunRepository repo, SyncWorker worker) {
        this.repo = repo;
        this.worker = worker;
    }

    /** Create SyncRun(RUNNING) and hand off fetch+upsert to the async worker; returns 202 payload. */
    @Transactional
    public SyncRunDto run(SyncRunRequest req) {
        SyncRun run = new SyncRun();
        run.setSource(req.source() == null ? "WB" : req.source());
        run.setStatus("RUNNING");
        run.setStartedAt(Instant.now());
        run.setUpsertedCount(0);
        run.setMessage(null);
        SyncRun saved = repo.save(run);
        // capture the RUNNING snapshot before handing off; the async worker mutates the entity
        SyncRunDto dto = Mappers.toDto(saved);
        worker.execute(saved, req.limit() == null ? DEFAULT_LIMIT : req.limit());
        return dto;
    }

    @Transactional(readOnly = true)
    public List<SyncRunDto> runs() {
        return repo.findAllByOrderByIdDesc().stream().map(Mappers::toDto).toList();
    }
}