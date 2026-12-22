# MarketHub — Final Status (T8)

Tag `v0.1.0` · history `[T0]…[T7]` + `[G1]/[G2]` gates · all suites green from clean state.

## How to run

```bash
cd ~/projects/markethub
docker compose -f infra/docker-compose.yml up --build   # storefront :3000, API :8080, postgres :5432(compose net)
# demo mode (no backend): cd frontend && echo NEXT_PUBLIC_USE_MOCK=true > .env.local && npm run dev
# tests: cd backend && mvn -q test · cd frontend && npm run build · cd e2e && npx playwright test
```

## What each agent did

| Task | Agent | Commit | Result |
|------|-------|--------|--------|
| T0 scaffold + plan | main | `21aa65b`, `afd1bfa` | monorepo, plan of record |
| T1 backend core | A | `d573852` | schema/seed (20 products, 5 orders), products/orders/stats API, 10 tests |
| T2 storefront | B | `57d876e` | catalog (search/filter/pagination), product page, cart, checkout, Russian UI |
| T3 infra/docs/e2e | C | `5fea59b` | Dockerfiles, compose, CI, docs skeleton, Playwright scaffold |
| G1 gate | main | `3c9fb25` | clean merges; standalone-output fix |
| T4 WB sync | A | `79798cf` | mock/live clients, mapper, async SyncRun (upsert by externalId), +12 tests |
| T5 admin panel | B | `6a6d466` | dashboard, products CRUD, orders status, sync UI w/ polling |
| G2 gate | main | `c0390a9`, `63cc2df` | clean merges, suites green |
| T6 integration | main | `67d716b` | compose stack wired, contract smoke green; arm64 base-image fix |
| T7 e2e + docs | C | `c40ec3a` | 4 specs / 8 tests green; architecture, ai-workflow log, README |

## Verification (T8, clean state)

- `docker compose down -v && up --build` → all containers healthy
- backend `mvn -q test` → exit 0 (22 tests) · frontend `npm run build` → exit 0
- e2e `npx playwright test` → 8 passed (catalog/product/admin/checkout)

## Known gaps

- Live WB API geo-blocked (403 from this network) — mock is default; live client + FAILED path implemented and exercised.
- Order/Stats totals are currency-less (frozen contract) — rendered as ₽; revisit if BYN orders appear.
- Admin has no auth guard (demo scope, per plan).
- Catalog pagination vs 300ms mount debounce quirk — worked around in e2e spec; retro item for frontend.
- Admin products list fetches size=200 without pagination (demo scale).
- T1 status evidence overwritten in `agent-a.md` by T4 (≤40-line rule); git `d573852` is the evidence.
