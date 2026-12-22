package com.tgt.markethub.repository;

import com.tgt.markethub.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface OrderRepository extends JpaRepository<Order, Long> {
    boolean existsByNumber(String number);
    Page<Order> findByStatus(String status, Pageable pageable);

    @Query("SELECT COALESCE(SUM(o.totalCents), 0) FROM Order o WHERE o.status IN ('PAID','SHIPPED','DONE')")
    long sumRevenue();
}
