package com.tgt.markethub.repository;

import com.tgt.markethub.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {
    Optional<Product> findByExternalId(String externalId);

    @Query("""
            SELECT p FROM Product p
            WHERE (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', CAST(:search AS text), '%')) OR LOWER(p.brand) LIKE LOWER(CONCAT('%', CAST(:search AS text), '%')) OR LOWER(p.sku) LIKE LOWER(CONCAT('%', CAST(:search AS text), '%')))
              AND (:category IS NULL OR p.category = CAST(:category AS text))
            """)
    Page<Product> search(@Param("search") String search, @Param("category") String category, Pageable pageable);

    List<Product> findByStockLessThanEqual(int stock);

    @Query("SELECT p.category, COUNT(p) FROM Product p GROUP BY p.category")
    List<Object[]> countByCategory();
}
