package com.tgt.markethub.repository;

import com.tgt.markethub.entity.SyncRun;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SyncRunRepository extends JpaRepository<SyncRun, Long> {
    List<SyncRun> findAllByOrderByIdDesc();
}
