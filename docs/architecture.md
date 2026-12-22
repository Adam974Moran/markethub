# MarketHub — Architecture

> Skeleton (T3). Fill in as T1/T2/T4 land. Source of truth for scope: `docs/plans/2026-12-22-markethub.md`.

## 1. Overview

MarketHub — demo full-stack app for a ТГТ vacancy: product catalog (WB sync + manual), orders, stats, admin panel.

- **Backend:** Spring Boot (Java 17), REST API under `/api`, PostgreSQL, Flyway migrations.
- **Frontend:** Next.js (Node 22), storefront + admin, mock mode via `NEXT_PUBLIC_USE_MOCK`.
- **E2E:** Playwright against the compose stack.

## 2. System context (C4)

```
┌──────────┐     HTTP :3000     ┌────────────────────┐    HTTP :8080/api    ┌────────────────────┐
│ Browser  │ ─────────────────► │ frontend (Next.js) │ ───────────────────► │ backend (Spring)   │
└──────────┘                    └────────────────────┘                      └─────────┬──────────┘
                                                                                      │ JDBC
                                                                            ┌─────────▼──────────┐
                                                                            │ postgres (pgdata)  │
                                                                            └────────────────────┘
```

_Placement: replace with C4 diagrams (context + container) when T6 integration lands._

## 3. Data model

Entities (frozen contract — plan §3): `Product`, `Order`, `OrderItem`, `SyncRun`.
Migrations: Flyway `V1` schema, `V2` seed (20 products, 5 orders).
ER sketch placeholder — fill after T1.

## 4. Sync flow (WB)

`POST /api/sync/run` → `SyncRun(RUNNING)` → async work (`WB_SYNC_MOCK=true` → fixture client, `WB_LIVE=true` → real WB search API) → upsert by `externalId` → `SyncRun(OK|FAILED, upsertedCount)`.
Detail: plan §3 "WB sync mapping" (T4).

## 5. Decisions

See plan **§0 Decision log** (`docs/plans/2026-12-22-markethub.md`). Contract changes: §3 Changelog.