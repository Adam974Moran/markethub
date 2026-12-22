# Agent A — T1 Backend core (branch t1/backend-core)

## Done
- `backend/pom.xml`: parent 3.3.6, Java 17, web/data-jpa/validation/postgresql/flyway-core/flyway-database-postgresql/test, no Lombok (records for DTOs).
- Flyway `V1__schema.sql` (products, orders, order_items, sync_runs per T1 step 3) + `V2__seed.sql` (20 products: 10× Бытовая техника, 10× Спорт и отдых; 4 items stock ≤3; 5 orders NEW/PAID/SHIPPED/DONE/CANCELLED, 1–3 items each, totals computed via SQL UPDATE).
- `application.yml`: env-driven datasource (defaults per .env.example, password pg2026x9q), flyway enabled, ddl-auto=validate, port 8080, context-path /api; CORS bean allowing http://localhost:3000 (GET/POST/PUT/PATCH/DELETE).
- Entities (Product, Order, OrderItem, SyncRun) + repositories (ProductRepository paged search/filter + category counts + low-stock; OrderRepository status filter + revenue sum; SyncRunRepository desc).
- DTO records mirroring §3 exactly: ProductDto, OrderDto, OrderItemDto, SyncRunDto, StatsDto (+CategoryCount), Page<T>, request records with bean validation.
- Services: ProductService (CRUD, paged search, duplicate-sku 409), OrderService (create computes names/prices/total from products, status transition), StatsService (counts, revenue=PAID/SHIPPED/DONE, lowStock≤3, byCategory), SyncService (minimal RUNNING run for T1 contract; real sync in T4).
- Controllers: /products (GET list/get, POST 201, PUT, DELETE 204), /orders (GET list/get, POST 201, PATCH status), /sync (POST run 202, GET runs), /stats.
- GlobalExceptionHandler: §3 error format `{error:{code,message}}` — 400 VALIDATION_ERROR, 404 NOT_FOUND, 409 CONFLICT, 500 INTERNAL_ERROR (+ NoResourceFound → 404).
- Tests (no DB): @WebMvcTest ProductControllerTest (6 tests: list shape, 404, 400 validation ×2, 201 create, 204 delete); OrderServiceTest (total computation, unknown product 404); StatsServiceTest (aggregation, empty). 10 tests, 0 failures.
- Dev postgres up via infra/docker-compose.dev.yml; app ran, curl-verified /api/products (RT-001 present), /api/stats (productCount=20), /api/orders, /api/sync/run; app stopped, postgres left running.

## Verify
```
Tests run: 10, Failures: 0, Errors: 0, Skipped: 0  (surefire)
mvn -q test            → exit 0 (BUILD SUCCESS)
mvn -q -DskipTests package → exit 0 (target/markethub-0.1.0-SNAPSHOT.jar)
curl /api/products?size=3 → {"items":[{"id":1,"sku":"RT-001",...}]}  (RT-001 present)
curl /api/stats → {"productCount":20,"orderCount":5,"revenueCents":150100,"lowStockCount":4,...}
curl /api/products/999 → 404
```
Note: JAVA_HOME=/opt/homebrew/opt/openjdk@17 required (system default is Java 27; spring-boot toolchain needs 17).

## Deviations
- SyncService is a stub in T1 (creates SyncRun RUNNING, no upsert work) — full WB sync is T4 per plan; contract endpoints exist so T4 only adds client/mapper/async.
- Order number generation: random ORD-###### with existsByNumber retry (no sequence in schema).
- Added NoResourceFoundException → 404 mapping (not in §3 error table; keeps unknown paths from becoming 500).

## Open questions
- None blocking. T4: confirm WB fixture location (src/test/resources) is acceptable for mock client reuse at runtime (test resources not on main classpath — may need main/resources fixture instead).