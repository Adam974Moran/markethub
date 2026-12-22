package com.tgt.markethub.controller;

import static org.hamcrest.Matchers.nullValue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.tgt.markethub.dto.SyncRunDto;
import com.tgt.markethub.dto.SyncRunRequest;
import com.tgt.markethub.exception.GlobalExceptionHandler;
import com.tgt.markethub.service.SyncService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(SyncController.class)
class SyncControllerTest {

    @Autowired MockMvc mvc;
    @MockBean SyncService service;

    private SyncRunDto running() {
        return new SyncRunDto(1L, "WB", "RUNNING", "2026-12-22T00:00:00Z", null, 0, null);
    }

    @Test
    void postRunReturns202WithSyncRunShape() throws Exception {
        given(service.run(any(SyncRunRequest.class))).willReturn(running());
        mvc.perform(post("/sync/run")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"source\":\"WB\",\"limit\":5}"))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.source").value("WB"))
                .andExpect(jsonPath("$.status").value("RUNNING"))
                .andExpect(jsonPath("$.startedAt").value("2026-12-22T00:00:00Z"))
                .andExpect(jsonPath("$.finishedAt").value(nullValue()))
                .andExpect(jsonPath("$.upsertedCount").value(0))
                .andExpect(jsonPath("$.message").value(nullValue()));
        verify(service).run(new SyncRunRequest("WB", 5));
    }

    @Test
    void postRunInvalidSourceReturns400() throws Exception {
        mvc.perform(post("/sync/run")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"source\":\"OZON\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("VALIDATION_ERROR"));
    }

    @Test
    void postRunInvalidLimitReturns400() throws Exception {
        mvc.perform(post("/sync/run")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"source\":\"WB\",\"limit\":0}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("VALIDATION_ERROR"));
    }

    @Test
    void getRunsReturnsSyncRunList() throws Exception {
        given(service.runs()).willReturn(List.of(
                new SyncRunDto(2L, "WB", "OK", "2026-12-22T00:00:00Z", "2026-12-22T00:00:02Z", 5, null),
                running()));
        mvc.perform(get("/sync/runs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(2))
                .andExpect(jsonPath("$[0].status").value("OK"))
                .andExpect(jsonPath("$[0].upsertedCount").value(5));
    }
}