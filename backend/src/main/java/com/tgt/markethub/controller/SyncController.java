package com.tgt.markethub.controller;

import com.tgt.markethub.dto.SyncRunDto;
import com.tgt.markethub.dto.SyncRunRequest;
import com.tgt.markethub.service.SyncService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/sync")
public class SyncController {
    private final SyncService service;

    public SyncController(SyncService service) {
        this.service = service;
    }

    @PostMapping("/run")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public SyncRunDto run(@Valid @RequestBody SyncRunRequest req) {
        return service.run(req);
    }

    @GetMapping("/runs")
    public List<SyncRunDto> runs() {
        return service.runs();
    }
}
