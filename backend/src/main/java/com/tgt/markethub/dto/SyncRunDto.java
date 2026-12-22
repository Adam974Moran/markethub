package com.tgt.markethub.dto;

public record SyncRunDto(
        long id,
        String source,
        String status,
        String startedAt,
        String finishedAt,
        int upsertedCount,
        String message
) {
}
