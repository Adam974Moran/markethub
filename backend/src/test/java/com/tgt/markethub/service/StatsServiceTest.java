package com.tgt.markethub.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import com.tgt.markethub.dto.StatsDto;
import com.tgt.markethub.entity.Product;
import com.tgt.markethub.repository.OrderRepository;
import com.tgt.markethub.repository.ProductRepository;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class StatsServiceTest {

    @Mock ProductRepository productRepo;
    @Mock OrderRepository orderRepo;
    StatsService service;

    @BeforeEach
    void setUp() {
        service = new StatsService(productRepo, orderRepo);
    }

    private Product product(String category, int stock) {
        Product p = new Product();
        p.setCategory(category);
        p.setStock(stock);
        return p;
    }

    @Test
    void aggregatesCountsRevenueLowStockAndCategories() {
        when(productRepo.count()).thenReturn(20L);
        when(orderRepo.count()).thenReturn(5L);
        when(orderRepo.sumRevenue()).thenReturn(500000L);
        when(productRepo.findByStockLessThanEqual(3)).thenReturn(List.of(product("A", 1), product("B", 3)));
        when(productRepo.countByCategory()).thenReturn(List.of(
                new Object[]{"Бытовая техника", 10L},
                new Object[]{"Спорт и отдых", 10L}));

        StatsDto stats = service.get();

        assertThat(stats.productCount()).isEqualTo(20);
        assertThat(stats.orderCount()).isEqualTo(5);
        assertThat(stats.revenueCents()).isEqualTo(500000);
        assertThat(stats.lowStockCount()).isEqualTo(2);
        assertThat(stats.byCategory()).hasSize(2);
        assertThat(stats.byCategory().get(0).category()).isEqualTo("Бытовая техника");
        assertThat(stats.byCategory().get(1).count()).isEqualTo(10);
    }

    @Test
    void emptyCatalogYieldsZeroes() {
        when(productRepo.count()).thenReturn(0L);
        when(orderRepo.count()).thenReturn(0L);
        when(orderRepo.sumRevenue()).thenReturn(0L);
        when(productRepo.findByStockLessThanEqual(3)).thenReturn(List.of());
        when(productRepo.countByCategory()).thenReturn(List.of());

        StatsDto stats = service.get();

        assertThat(stats.productCount()).isZero();
        assertThat(stats.revenueCents()).isZero();
        assertThat(stats.lowStockCount()).isZero();
        assertThat(stats.byCategory()).isEmpty();
    }
}
