# MarketHub — Architecture

> Source of truth for scope: `docs/plans/2026-12-22-markethub.md` (frozen contract in §3).
> Status evidence per task: `docs/status/agent-<x>.md`.

## 1. Overview

MarketHub — demo full-stack marketplace-seller toolkit for a ТГТ vacancy: product
catalog (manual CRUD), orders, stats, admin panel. Built in ~1 day by
parallel AI agents (see [ai-workflow.md](ai-workflow.md)).

- **Backend** — `backend/`: Spring Boot 3 (Java 17, Maven). REST API under `/api`,
  PostgreSQL 16, Flyway schema + seed. Layers: `controller → service → repository`,
  DTOs mirror the frozen TS contract (§3).
- **Frontend** — `frontend/`: Next.js 15 (App Router, React 19, TS, Tailwind).
  Storefront (`/`, `/product/[id]`, `/cart`) + admin (`/admin`, `/admin/products`,
  `/admin/orders`). Typed API client (`src/lib/api.ts`) with an
  in-memory mock fallback (`NEXT_PUBLIC_USE_MOCK=true`); cart in `localStorage`.
- **Infra** — `infra/`: Dockerfiles (backend multi-stage Maven→JRE-alpine; frontend
  node:22 standalone), `docker-compose.yml` (postgres + backend + frontend),
  GitHub Actions CI.
- **E2E** — `e2e/`: Playwright (chromium) against the running compose stack.

## 2. System context

```mermaid
graph LR
    Browser -->|"HTTP :3000"| FE["frontend (Next.js 15)"]
    FE -->|"HTTP :8080/api (CORS: :3000)"| BE["backend (Spring Boot 3)"]
    BE -->|JDBC| PG[("postgres 16 (volume pgdata)")]
```

Compose services: `postgres` (healthcheck-gated), `backend` (depends_on healthy),
`frontend` (depends_on backend). Postgres host port intentionally unpublished
(:5432 may be occupied by a dev container).

## 3. Data model (Flyway V1 schema, real DDL)

Entities: `Product`, `Order`, `OrderItem` (contract §3).

```sql
products (
  id BIGSERIAL PK, sku TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
  brand TEXT NOT NULL, category TEXT NOT NULL,
  price_cents BIGINT NOT NULL, currency TEXT NOT NULL,   -- BYN | RUB
  stock INTEGER NOT NULL, image_url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
)
-- V5 dropped source/external_id (WB sync removal) and the sync_runs table.
orders (
  id BIGSERIAL PK, number TEXT UNIQUE NOT NULL,          -- ORD-###### generated
  status TEXT NOT NULL,                                  -- NEW|PAID|SHIPPED|DONE|CANCELLED
  customer_name TEXT NOT NULL, total_cents BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
)
order_items (
  id BIGSERIAL PK,
  order_id  BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id BIGINT,                                     -- nullable snapshot link
  name TEXT NOT NULL, qty INTEGER NOT NULL, price_cents BIGINT NOT NULL  -- denormalized snapshot
)
```

Relations: `orders 1—* order_items`; `order_items.*—products` (by id, snapshot
name/price kept for history).

**Seed (V2):** 20 products (10× `Бытовая техника` — RAGEX/Electrolux/Beko,
10× `Спорт и отдых` — KELME/FN/Joma; prices 500–500000 kopecks; stock 0–50 with
low-stock items; sku `RT-###`/`SP-###`) + 5 orders (one per status) via
`order_items`.

## 4. API surface (frozen contract §3)

`GET/POST/PUT/DELETE /api/products[/{id}]` (search/category/page/size; 409 on
duplicate sku) · `GET/POST /api/orders[/{id}]`, `PATCH /api/orders/{id}/status`
(server computes names/prices/total) · `GET /api/stats` (counts, revenue,
low-stock, by-category). Errors:
`{error:{code,message}}` — 400/404/409/500. Full table + TS types: plan §3.

## 5. Decision log (copied from plan §0)

| # | Decision | Rationale |
|---|----------|-----------|
| D1 | Java/Spring Boot backend | Candidate's main skill (user decision, 2026-12-22) |
| D2 | Next.js TS frontend | Matches vacancy stack (React/Next.js); fast to build |
| D3 | PostgreSQL 16 + Flyway | Versioned schema + reproducible seed |
| D4 | Wildberries public API + mock fallback | Superseded: WB sync removed; catalog is manual CRUD only |
| D5 | Russian UI language | ТГТ is a Belarusian company |
| D6 | Monorepo, disjoint file ownership | Zero merge conflicts between parallel agents |
| D7 | Capacitor mobile app = optional stretch (T9) | Time-boxed; only if everything else is green |

## 6. E2E strategy

Playwright (chromium, `e2e/tests/`) runs against the live compose stack
(`baseURL :3000`, no `webServer`): catalog pagination ≥20 products + debounced
search; product detail + add-to-cart; admin product create/delete, order status
change; cart → order → success screen with order
number (verified against the API). Specs are written against the live stack with
unique fixtures (timestamped sku) and API cross-checks.