package com.tgt.markethub.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willThrow;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tgt.markethub.dto.Page;
import com.tgt.markethub.dto.ProductDto;
import com.tgt.markethub.dto.ProductRequest;
import com.tgt.markethub.exception.GlobalExceptionHandler;
import com.tgt.markethub.exception.NotFoundException;
import com.tgt.markethub.service.ProductService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(ProductController.class)
class ProductControllerTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @MockBean ProductService service;

    private ProductDto dto(long id, String sku) {
        return new ProductDto(id, sku, "Тест", "Brand", "Категория", 1000, "BYN", 5,
                null, "MANUAL", null, "2026-12-22T00:00:00Z");
    }

    @Test
    void listReturnsPageShape() throws Exception {
        given(service.list(null, null, 0, 20)).willReturn(new Page<>(List.of(dto(1, "RT-001")), 1L, 0, 20));
        mvc.perform(get("/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items").isArray())
                .andExpect(jsonPath("$.items[0].id").value(1))
                .andExpect(jsonPath("$.items[0].sku").value("RT-001"))
                .andExpect(jsonPath("$.items[0].priceCents").value(1000))
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.page").value(0))
                .andExpect(jsonPath("$.size").value(20));
    }

    @Test
    void getMissingReturns404ErrorFormat() throws Exception {
        given(service.get(999L)).willThrow(new NotFoundException("Product not found: 999"));
        mvc.perform(get("/products/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error.code").value("NOT_FOUND"))
                .andExpect(jsonPath("$.error.message").exists());
    }

    @Test
    void createInvalidReturns400() throws Exception {
        mvc.perform(post("/products").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("VALIDATION_ERROR"));
    }

    @Test
    void updateInvalidReturns400() throws Exception {
        mvc.perform(put("/products/1").contentType(MediaType.APPLICATION_JSON).content("{\"priceCents\":-1}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error.code").value("VALIDATION_ERROR"));
    }

    @Test
    void createValidReturns201() throws Exception {
        ProductRequest req = new ProductRequest("RT-999", "Товар", "Brand", "Категория", 500L, "BYN", 1, null);
        given(service.create(any(ProductRequest.class))).willReturn(dto(10, "RT-999"));
        mvc.perform(post("/products").contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.sku").value("RT-999"));
    }

    @Test
    void deleteReturns204() throws Exception {
        mvc.perform(delete("/products/1"))
                .andExpect(status().isNoContent());
        verify(service).delete(eq(1L));
    }
}
