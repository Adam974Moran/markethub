package com.tgt.markethub.service;

import com.tgt.markethub.dto.CreateOrderRequest;
import com.tgt.markethub.dto.OrderDto;
import com.tgt.markethub.dto.OrderStatusRequest;
import com.tgt.markethub.dto.Page;
import com.tgt.markethub.entity.Order;
import com.tgt.markethub.entity.OrderItem;
import com.tgt.markethub.entity.Product;
import com.tgt.markethub.exception.NotFoundException;
import com.tgt.markethub.repository.OrderRepository;
import com.tgt.markethub.repository.ProductRepository;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Set;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {
    private static final Set<String> STATUSES = Set.of("NEW", "PAID", "SHIPPED", "DONE", "CANCELLED");
    private static final SecureRandom RANDOM = new SecureRandom();

    private final OrderRepository orderRepo;
    private final ProductRepository productRepo;

    public OrderService(OrderRepository orderRepo, ProductRepository productRepo) {
        this.orderRepo = orderRepo;
        this.productRepo = productRepo;
    }

    @Transactional(readOnly = true)
    public Page<OrderDto> list(String status, int page, int size) {
        org.springframework.data.domain.Page<Order> result = (status == null || status.isBlank())
                ? orderRepo.findAll(PageRequest.of(page, size))
                : orderRepo.findByStatus(status, PageRequest.of(page, size));
        return new com.tgt.markethub.dto.Page<>(result.getContent().stream().map(Mappers::toDto).toList(),
                result.getTotalElements(), page, size);
    }

    @Transactional(readOnly = true)
    public OrderDto get(long id) {
        return orderRepo.findById(id).map(Mappers::toDto)
                .orElseThrow(() -> new NotFoundException("Order not found: " + id));
    }

    @Transactional
    public OrderDto create(CreateOrderRequest req) {
        Order order = new Order();
        order.setNumber(generateNumber());
        order.setStatus("NEW");
        order.setCustomerName(req.customerName());
        order.setCreatedAt(Instant.now());

        long total = 0;
        for (CreateOrderRequest.Item item : req.items()) {
            Product p = productRepo.findById(item.productId())
                    .orElseThrow(() -> new NotFoundException("Product not found: " + item.productId()));
            OrderItem oi = new OrderItem();
            oi.setProductId(p.getId());
            oi.setName(p.getName());
            oi.setQty(item.qty());
            oi.setPriceCents(p.getPriceCents());
            order.addItem(oi);
            total += p.getPriceCents() * item.qty();
        }
        order.setTotalCents(total);
        return Mappers.toDto(orderRepo.save(order));
    }

    @Transactional
    public OrderDto updateStatus(long id, OrderStatusRequest req) {
        Order order = orderRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("Order not found: " + id));
        if (!STATUSES.contains(req.status())) {
            throw new IllegalArgumentException("Invalid status: " + req.status());
        }
        order.setStatus(req.status());
        return Mappers.toDto(orderRepo.save(order));
    }

    private String generateNumber() {
        String candidate = "ORD-" + (100000L + RANDOM.nextInt(900000));
        while (orderRepo.existsByNumber(candidate)) {
            candidate = "ORD-" + (100000L + RANDOM.nextInt(900000));
        }
        return candidate;
    }
}
