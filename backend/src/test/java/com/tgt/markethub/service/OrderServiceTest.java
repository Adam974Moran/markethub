package com.tgt.markethub.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.tgt.markethub.dto.CreateOrderRequest;
import com.tgt.markethub.dto.OrderDto;
import com.tgt.markethub.entity.Order;
import com.tgt.markethub.entity.Product;
import com.tgt.markethub.exception.NotFoundException;
import com.tgt.markethub.repository.OrderRepository;
import com.tgt.markethub.repository.ProductRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock OrderRepository orderRepo;
    @Mock ProductRepository productRepo;
    OrderService service;

    @BeforeEach
    void setUp() {
        service = new OrderService(orderRepo, productRepo);
    }

    private Product product(long id, long priceCents) {
        Product p = new Product();
        p.setId(id);
        p.setSku("RT-00" + id);
        p.setName("Товар " + id);
        p.setBrand("B");
        p.setCategory("C");
        p.setPriceCents(priceCents);
        p.setCurrency("BYN");
        p.setStock(5);
        p.setSource("MANUAL");
        return p;
    }

    @Test
    void createComputesNamesPricesAndTotal() {
        when(productRepo.findById(1L)).thenReturn(Optional.of(product(1L, 10000)));
        when(productRepo.findById(2L)).thenReturn(Optional.of(product(2L, 2500)));
        when(orderRepo.save(any(Order.class))).thenAnswer(inv -> {
            Order saved = inv.getArgument(0);
            saved.setId(100L);
            return saved;
        });

        CreateOrderRequest req = new CreateOrderRequest("Иван",
                List.of(new CreateOrderRequest.Item(1L, 2), new CreateOrderRequest.Item(2L, 1)));
        OrderDto dto = service.create(req);

        assertThat(dto.totalCents()).isEqualTo(22500);
        assertThat(dto.status()).isEqualTo("NEW");
        assertThat(dto.customerName()).isEqualTo("Иван");
        assertThat(dto.items()).hasSize(2);
        assertThat(dto.items().get(0).name()).isEqualTo("Товар 1");
        assertThat(dto.items().get(0).priceCents()).isEqualTo(10000);
        assertThat(dto.items().get(0).qty()).isEqualTo(2);
        assertThat(dto.items().get(1).priceCents()).isEqualTo(2500);
    }

    @Test
    void createUnknownProductThrows404() {
        when(productRepo.findById(42L)).thenReturn(Optional.empty());
        CreateOrderRequest req = new CreateOrderRequest("Иван", List.of(new CreateOrderRequest.Item(42L, 1)));
        org.assertj.core.api.Assertions.assertThatThrownBy(() -> service.create(req))
                .isInstanceOf(NotFoundException.class);
    }
}
