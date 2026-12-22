package com.tgt.markethub.service;

import com.tgt.markethub.dto.StatsDto;
import com.tgt.markethub.repository.OrderRepository;
import com.tgt.markethub.repository.ProductRepository;
import java.util.Comparator;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StatsService {
    private final ProductRepository productRepo;
    private final OrderRepository orderRepo;

    public StatsService(ProductRepository productRepo, OrderRepository orderRepo) {
        this.productRepo = productRepo;
        this.orderRepo = orderRepo;
    }

    @Transactional(readOnly = true)
    public StatsDto get() {
        var byCategory = productRepo.countByCategory().stream()
                .map(row -> new StatsDto.CategoryCount((String) row[0], (Long) row[1]))
                .sorted(Comparator.comparing(StatsDto.CategoryCount::category))
                .toList();
        return new StatsDto(
                productRepo.count(),
                orderRepo.count(),
                orderRepo.sumRevenue(),
                productRepo.findByStockLessThanEqual(3).size(),
                byCategory);
    }
}
