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
    private final SyncRunRepository repo;

    public SyncService(SyncRunRepository repo) {
        this.repo = repo;
    }

    @Transactional
    public SyncRunDto run(SyncRunRequest req) {
        SyncRun run = new SyncRun();
        run.setSource(req.source() == null ? "WB" : req.source());
        run.setStatus("RUNNING");
        run.setStartedAt(Instant.now());
        run.setUpsertedCount(0);
        run.setMessage(null);
        return Mappers.toDto(repo.save(run));
    }

    @Transactional(readOnly = true)
    public List<SyncRunDto> runs() {
        return repo.findAllByOrderByIdDesc().stream().map(Mappers::toDto).toList();
    }
}
