package com.tgt.markethub.service;

import com.tgt.markethub.dto.Page;
import com.tgt.markethub.dto.ProductDto;
import com.tgt.markethub.dto.ProductRequest;
import com.tgt.markethub.entity.Product;
import com.tgt.markethub.exception.ConflictException;
import com.tgt.markethub.exception.NotFoundException;
import com.tgt.markethub.repository.ProductRepository;
import java.time.Instant;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {
    private final ProductRepository repo;

    public ProductService(ProductRepository repo) {
        this.repo = repo;
    }

    @Transactional(readOnly = true)
    public Page<ProductDto> list(String search, String category, int page, int size) {
        String s = (search == null || search.isBlank()) ? null : search;
        String c = (category == null || category.isBlank()) ? null : category;
        var result = repo.search(s, c, PageRequest.of(page, size));
        return new Page<>(result.getContent().stream().map(Mappers::toDto).toList(),
                result.getTotalElements(), page, size);
    }

    @Transactional(readOnly = true)
    public ProductDto get(long id) {
        return repo.findById(id).map(Mappers::toDto)
                .orElseThrow(() -> new NotFoundException("Product not found: " + id));
    }

    @Transactional
    public ProductDto create(ProductRequest req) {
        if (repo.findAll().stream().anyMatch(p -> p.getSku().equalsIgnoreCase(req.sku()))) {
            throw new ConflictException("Duplicate sku: " + req.sku());
        }
        Product p = new Product();
        p.setSku(req.sku());
        p.setName(req.name());
        p.setBrand(req.brand());
        p.setCategory(req.category());
        p.setPriceCents(req.priceCents());
        p.setCurrency(req.currency());
        p.setStock(req.stock());
        p.setImageUrl(req.imageUrl());
        p.setSource("MANUAL");
        p.setExternalId(null);
        p.setUpdatedAt(Instant.now());
        return Mappers.toDto(repo.save(p));
    }

    @Transactional
    public ProductDto update(long id, ProductRequest req) {
        Product p = repo.findById(id)
                .orElseThrow(() -> new NotFoundException("Product not found: " + id));
        p.setSku(req.sku());
        p.setName(req.name());
        p.setBrand(req.brand());
        p.setCategory(req.category());
        p.setPriceCents(req.priceCents());
        p.setCurrency(req.currency());
        p.setStock(req.stock());
        p.setImageUrl(req.imageUrl());
        p.setUpdatedAt(Instant.now());
        return Mappers.toDto(repo.save(p));
    }

    @Transactional
    public void delete(long id) {
        if (!repo.existsById(id)) {
            throw new NotFoundException("Product not found: " + id);
        }
        repo.deleteById(id);
    }
}
