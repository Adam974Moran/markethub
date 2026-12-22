# MarketHub Implementation Plan

> **For subagents:** This plan is the SINGLE SOURCE OF TRUTH. Read ONLY this file + your own owned files. Follow §4 Context Rules strictly. Do not ask for context outside this file.

**Goal:** Demo project for the ТГТ "Product Builder (AI)" vacancy — a marketplace-seller toolkit (catalog, orders, admin panel, WB sync) built via an AI-agent workflow in ~1 day, showcasing the exact process ТГТ uses (task AI → review → test → ship).

**Architecture:** Monorepo. `backend/` = Spring Boot 3 (Java 17, Maven) REST API over PostgreSQL 16 (Flyway schema+seed). `frontend/` = Next.js 15 (App Router, TS, Tailwind) storefront + admin with a typed API client and mock fallback. `infra/` = Docker Compose (pg + backend + frontend) + GitHub Actions CI. `e2e/` = Playwright.

**Tech stack:** Java 17 · Spring Boot 3.3.x · Maven · Spring Web/Data JPA/Validation · Flyway · PostgreSQL 16 · Next.js 15 · React 19 · TypeScript · Tailwind · Docker Compose · Playwright · GitHub Actions.

---

## 0. Decision log

| # | Decision | Rationale |
|---|----------|-----------|
| D1 | Java/Spring Boot backend | Candidate's main skill (user decision, 2026-12-22) |
| D2 | Next.js TS frontend | Matches vacancy stack (React/Next.js); fast to build |
| D3 | PostgreSQL 16 + Flyway | Versioned schema + reproducible seed |
| D4 | Wildberries public API + mock fallback | No auth needed; resilient to API shape drift |
| D5 | Russian UI language | ТГТ is a Belarusian company |
| D6 | Monorepo, disjoint file ownership | Zero merge conflicts between parallel agents |
| D7 | Capacitor mobile app = optional stretch (T9) | Time-boxed; only if everything else is green |

## 1. Repo layout & file ownership (FROZEN)

```
markethub/
├── backend/            # Agent A  (Spring Boot)
├── frontend/           # Agent B  (Next.js)
├── infra/              # Agent C  (Dockerfiles, compose, CI)
├── e2e/                # Agent C  (Playwright)
├── docs/               # Agent C  (README, architecture, ai-workflow, status/)
│   ├── plans/          # this file (frozen after T0; changelog in §3 only)
│   └── status/         # each agent writes agent-<x>.md here
├── .gitignore          # T0 (main session)
└── .env.example        # T0 (main session)
```

Ownership rules: an agent edits ONLY its directories. Cross-cutting fixes (root files, other dirs) → report in status file, main session applies.

## 2. Branch map & execution order (SEQUENTIAL — llama-server max threads = 1)

Worktrees: main = `~/projects/markethub` · t1 = `~/projects/mh-t1` · t2 = `~/projects/mh-t2` · t3 = `~/projects/mh-t3` (t4/t5 branches created at G1; reuse mh-t1/mh-t2 worktrees via checkout).

Order — ONE subagent at a time, wait for each result + §4b snapshot before next:
1. **T1** (Agent A @ mh-t1, branch `t1/backend-core`)
2. **T2** (Agent B @ mh-t2, branch `t2/frontend-store`)
3. **T3** (Agent C @ mh-t3, branch `t3/infra-docs`)
4. **G1** (main session): merge t1,t2,t3 → main; quick verify; create `t4/backend-sync`, `t5/frontend-admin` from main
5. **T4** (Agent A, branch `t4/backend-sync`)
6. **T5** (Agent B, branch `t5/frontend-admin`)
7. **G2** (main session): merge t4,t5 → main; quick verify
8. **T6** integration (main session, on main)
9. **T7** (Agent C, from main)
10. **T8** final (main session, on main)

Each agent works in its own worktree → no checkout/index conflicts even if runs overlap.

## 3. API contract (FROZEN after T0)

**Ports/URLs:** backend `:8080`, context path `/api`. Frontend `:3000`, env `NEXT_PUBLIC_API_BASE=http://localhost:8080`. CORS: allow origin `http://localhost:3000`, methods GET/POST/PUT/PATCH/DELETE.

**Types (TS — mirror exactly in Java DTOs/records):**

```ts
type Currency = "BYN" | "RUB";
type ProductSource = "WB" | "MANUAL";
type OrderStatus = "NEW" | "PAID" | "SHIPPED" | "DONE" | "CANCELLED";
type SyncStatus = "RUNNING" | "OK" | "FAILED";

interface Product {
  id: number; sku: string; name: string; brand: string; category: string;
  priceCents: number; currency: Currency; stock: number;
  imageUrl: string | null; source: ProductSource; externalId: string | null;
  updatedAt: string; // ISO-8601
}
interface OrderItem { productId: number; name: string; qty: number; priceCents: number }
interface Order {
  id: number; number: string; status: OrderStatus; customerName: string;
  totalCents: number; createdAt: string; items: OrderItem[];
}
interface SyncRun {
  id: number; source: "WB"; status: SyncStatus; startedAt: string;
  finishedAt: string | null; upsertedCount: number; message: string | null;
}
interface Stats {
  productCount: number; orderCount: number; revenueCents: number; lowStockCount: number;
  byCategory: { category: string; count: number }[];
}
interface Page<T> { items: T[]; total: number; page: number; size: number }
```

**Endpoints:**

| Method | Path | Body / Query | Response |
|--------|------|--------------|----------|
| GET | /api/products | `?search=&category=&page=0&size=20` | `Page<Product>` |
| GET | /api/products/{id} | — | `Product` (404 if missing) |
| POST | /api/products | `Omit<Product,"id"\|"updatedAt"\|"source"\|"externalId">` | `Product` (201) |
| PUT | /api/products/{id} | same as POST body | `Product` |
| DELETE | /api/products/{id} | — | 204 |
| GET | /api/orders | `?status=` | `Page<Order>` |
| GET | /api/orders/{id} | — | `Order` |
| POST | /api/orders | `{customerName, items:[{productId,qty}]}` (server computes names/prices/total) | `Order` (201) |
| PATCH | /api/orders/{id}/status | `{status}` | `Order` |
| POST | /api/sync/run | `{source:"WB", limit?:number}` (default 20) | `SyncRun` (202) |
| GET | /api/sync/runs | — | `SyncRun[]` desc |
| GET | /api/stats | — | `Stats` |

**Errors:** `{ "error": { "code": string, "message": string } }` — 400 validation, 404 not found, 409 conflict (e.g. duplicate sku), 500 unexpected.

**Seed (Flyway V2):** 20 products — 10× category `Бытовая техника` (brands RAGEX, Electrolux, Beko), 10× `Спорт и отдых` (KELME, FN, Joma); prices 500–500000 kopecks; stock 0–50 (≥2 items with stock ≤3 for lowStock); 5 orders (statuses NEW/PAID/SHIPPED/DONE/CANCELLED) with 1–3 items each via `order_items` table. `sku` format: `RT-001`… / `SP-001`…

**WB sync mapping (T4):** search endpoint `https://search.wb.ru/exactmatch/ru/common/v5/search?query=<q>&dest=-1257786` (verify live shape; pin with JSON fixture test). Map: `name→name`, `brand→brand`, `salePriceU||priceU→priceCents` (kopecks), `currency="RUB"`, `id→externalId`, `source="WB"`, category from query term, `imageUrl` best-effort or null. Upsert by `externalId`. Env `WB_SYNC_MOCK=true` (default) → `MockWbSyncClient` returns fixture products; `WB_LIVE=true` → real HTTP. Sync runs async: create SyncRun(RUNNING) → work → update OK/FAILED + upsertedCount.

## 4. Context rules (ALL agents — strict)

1. Read ONLY: this plan (§1, §3, §4, your task §5) + files you own. Never explore the whole repo.
2. Do NOT paste code or file contents into your final reply.
3. Commit per task: `git add <your files> && git commit -m "[T<n>] <summary>"` (frequent commits inside the task).
4. Write `docs/status/agent-<x>.md` (≤40 lines): `## Done` / `## Verify` (last ~10 lines of command output) / `## Deviations` / `## Open questions`.
5. Return to parent ≤15 lines: status (DONE/BLOCKED), verify command + exit code, deviations, open questions.
6. Contract is FROZEN. If a contract change is unavoidable: implement it, note it in your status file AND append one line to §3 Changelog below.
7. Verify = run the exact commands in your task §5 and confirm expected output. Never claim success without running them.
8. Blocked? Write status file with BLOCKED + reason, return. Do not improvise across ownership boundaries.

### §3 Changelog
_(empty)_

## 4b. Handover snapshots (MAIN SESSION — after EVERY subagent result)

After each subagent returns (T1–T5, T7, any fix-agent):
1. `memory_add` target=project — compact snapshot ≤10 lines:
   - task id + branch · files touched (dirs only) · commit hash + message
   - verify commands + exit codes · deviations · open questions · next task
2. Purpose: resumable state. If the main session dies, snapshots + `git log` + `docs/status/` fully reconstruct progress without re-reading code.
3. Do NOT paste agent output into the snapshot — summarize to ≤10 lines.

## 5. Tasks

### T0 — Scaffold (MAIN SESSION, ~30 min)

**Files:** create `~/projects/markethub` skeleton (plan file already exists).

**Steps:**
1. `cd ~/projects/markethub && git init -b main`
2. Verify toolchain: `node -v`, `mvn -v` (if missing: `brew install maven`), `docker info` (daemon up), `git --version`.
3. Write `.gitignore`: `target/ node_modules/ .next/ .env dist/ *.log .DS_Store e2e/test-results/ e2e/playwright-report/`
4. Write `.env.example`: `POSTGRES_PASSWORD=pg2026x9q POSTGRES_DB=markethub SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/markethub SPRING_DATASOURCE_USERNAME=postgres SPRING_DATASOURCE_PASSWORD=*** NEXT_PUBLIC_API_BASE=http://localhost:8080 WB_SYNC_MOCK=true`
5. Write `infra/docker-compose.dev.yml`: postgres only —
   ```yaml
   services:
     postgres:
       image: postgres:16-alpine
       environment: { POSTGRES_PASSWORD: pg2026x9q, POSTGRES_DB: markethub }
       ports: ["5432:5432"]
       healthcheck: { test: ["CMD-SHELL","pg_isready -U postgres"], interval: 5s, retries: 10 }
   ```
6. `mkdir -p docs/status backend frontend infra e2e` + empty `docs/status/.gitkeep`
7. `git add -A && git commit -m "[T0] scaffold monorepo"`
8. Create branches: `git branch t1/backend-core main && git branch t2/frontend-store main && git branch t3/infra-docs main`

**Verify:** `git log --oneline` shows [T0]; `docker compose -f infra/docker-compose.dev.yml up -d postgres && docker compose -f infra/docker-compose.dev.yml ps` → healthy; then `docker compose -f infra/docker-compose.dev.yml down`.

---

### T1 — Backend core (AGENT A, branch `t1/backend-core`, wave 1)

**Brief (dispatch prompt):** You are Agent A on MarketHub. cwd = repo root. Read plan §1, §3, §4 and Task T1. Execute ONLY T1 on branch `t1/backend-core` (`git checkout t1/backend-core`). You own `backend/**`.

**Files:** create `backend/pom.xml`, `backend/src/main/java/com/tgt/markethub/**`, `backend/src/main/resources/application.yml`, `backend/src/main/resources/db/migration/V1__schema.sql`, `V2__seed.sql`, `backend/src/test/java/**`.

**Steps:**
1. `pom.xml`: parent `spring-boot-starter-parent:3.3.6`, Java 17, deps: `spring-boot-starter-web`, `spring-boot-starter-data-jpa`, `spring-boot-starter-validation`, `org.postgresql:postgresql`, `org.flywaydb:flyway-core`, `org.flywaydb:flyway-database-postgresql`, test: `spring-boot-starter-test`. NO Lombok — use Java records for DTOs.
2. `application.yml`: datasource from env (`SPRING_DATASOURCE_URL/USERNAME/PASSWORD`, defaults per .env.example), `spring.flyway.enabled=true`, `spring.jpa.hibernate.ddl-auto=validate`, server.port=8080, CORS bean allowing `http://localhost:3000`.
3. V1 schema: `products` (id bigserial PK, sku text unique, name, brand, category, price_cents bigint, currency text, stock int, image_url text null, source text, external_id text null unique-null, updated_at timestamptz default now()), `orders` (id bigserial, number text unique, status text, customer_name, total_cents bigint, created_at), `order_items` (id bigserial, order_id FK, product_id bigint null, name, qty int, price_cents bigint), `sync_runs` (id bigserial, source, status, started_at, finished_at null, upserted_count int default 0, message text null).
4. V2 seed per §3 (20 products, 5 orders + items).
5. JPA entities + repositories; DTO records per §3; services: ProductService (CRUD + paged search/filter), OrderService (create computes names/prices from products, total; status transition), StatsService (counts, revenue = sum total_cents of PAID/SHIPPED/DONE, lowStock = stock<=3, byCategory counts); controllers per §3 contract; `GlobalExceptionHandler` → §3 error format; validation annotations on request bodies.
6. Tests (NO DB): `@WebMvcTest` for ProductController (list 200 shape, 404, 400 validation) with mocked service; unit tests for OrderService total computation + StatsService aggregation with mocked repos.
7. Start dev postgres: `docker compose -f infra/docker-compose.dev.yml up -d postgres`; run app `mvn -q spring-boot:run` (background), curl-check 3 endpoints, kill.

**Verify:** `cd backend && mvn -q test` → BUILD SUCCESS, 0 failures. `mvn -q -DskipTests package` → exit 0. Live curl: `curl -s localhost:8080/api/products?size=3 | head -c 300` contains `"items"` and seeded sku `RT-001`.

**Commit:** `[T1] backend core: schema, seed, products/orders/stats API`

---

### T2 — Frontend storefront (AGENT B, branch `t2/frontend-store`, wave 1)

**Brief:** You are Agent B on MarketHub. Read plan §1, §3, §4, Task T2. Execute ONLY T2 on `t2/frontend-store`. You own `frontend/**`.

**Files:** scaffold via `npx create-next-app@15 frontend --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm` (inside repo root; delete its .git if any). Then own: `frontend/src/lib/api.ts`, `frontend/src/lib/mock.ts`, `frontend/src/components/**`, `frontend/src/app/(store)/**`, layout, globals.

**Steps:**
1. `src/lib/api.ts`: typed client per §3 (fetch-based, `NEXT_PUBLIC_API_BASE`), every function has mock fallback: `const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true"` → serve from `src/lib/mock.ts` (20 products + 5 orders mirroring seed, same shapes). Export: `getProducts(params)`, `getProduct(id)`, `createProduct`, `updateProduct`, `deleteProduct`, `getOrders`, `getOrder`, `createOrder`, `updateOrderStatus`, `runSync`, `getSyncRuns`, `getStats`.
2. Layout: Russian UI, header nav (Каталог / Админ), Tailwind, clean minimal design, font sans.
3. `/` catalog: product grid (card: image or placeholder, name, brand, price formatted `₽`/`Br` from cents, stock badge), search input (debounced), category filter chips, pagination (page/size from API Page).
4. `/product/[id]`: detail page — image, full info, qty selector, "В корзину" → cart context (localStorage).
5. `/cart`: line items, qty edit, total, checkout form (customerName) → `createOrder` → success screen with order number.
6. Cart context in `src/lib/cart.tsx`.
7. `NEXT_PUBLIC_USE_MOCK=true` in `frontend/.env.local` (gitignore .env.local; add to .gitignore via status note if missing).

**Verify:** `cd frontend && npm run build` → exit 0. `npm run dev` (bg) → `curl -s localhost:3000 | grep -o "Каталог"` and `/product/1`, `/cart` return 200. Kill dev server.

**Commit:** `[T2] frontend: storefront catalog, product page, cart, checkout`

---

### T3 — Infra, CI, docs skeleton (AGENT C, branch `t3/infra-docs`, wave 1)

**Brief:** You are Agent C on MarketHub. Read plan §1, §3, §4, Task T3. Execute ONLY T3 on `t3/infra-docs`. You own `infra/**`, `.github/**`, `e2e/**`, `docs/**` (except plans/).

**Files:** `infra/Dockerfile.backend`, `infra/Dockerfile.frontend`, `infra/docker-compose.yml`, `.github/workflows/ci.yml`, `docs/README-skeleton.md`, `docs/architecture.md`, `docs/ai-workflow.md`, `docs/status/templates.md`, `e2e/package.json`, `e2e/playwright.config.ts`.

**Steps:**
1. `Dockerfile.backend`: multi-stage — `maven:3.9-eclipse-temurin-17` build (`mvn -q -DskipTests package`) → `eclipse-temurin:17-jre-alpine` run, EXPOSE 8080, java -jar.
2. `Dockerfile.frontend`: `node:22-alpine` — `npm ci`, `NEXT_PUBLIC_USE_MOCK=false npm run build` with `output: "standalone"` note (if frontend/next.config lacks standalone, add note in status file; do NOT edit frontend/).
3. `docker-compose.yml`: postgres (same as dev + volume `pgdata`), backend (build context `..` dockerfile `infra/Dockerfile.backend`, env from compose `environment:` block per .env.example, depends_on postgres healthy, ports 8080:8080), frontend (build `infra/Dockerfile.frontend`, env `NEXT_PUBLIC_API_BASE=http://localhost:8080`, ports 3000:3000, depends_on backend). Healthchecks where possible.
4. `ci.yml`: on push/PR — job backend (`actions/setup-java@v4` temurin 17, `mvn -q test` working-directory backend), job frontend (`setup-node@v4` 22, `npm ci && npm run build` working-directory frontend), job docker (`docker build` both Dockerfiles).
5. `docs/architecture.md`: skeleton with sections (Overview, C4 diagram placeholder, Data model, Sync flow, Decisions link to plan §0). `docs/ai-workflow.md`: log template — table `| Date | Agent | Task | Prompt summary | Review findings | Fixes |` + instructions to fill from status files. `docs/status/templates.md`: the 4-section status template.
6. `e2e/`: package.json (playwright `@playwright/test ^1.49`), playwright.config.ts (baseURL `http://localhost:3000`, chromium project, no webServer — stack runs via compose), `e2e/.gitignore` (test-results/, playwright-report/, node_modules/).
7. Root `README.md`: skeleton — title, what/why (ТГТ vacancy demo), stack, quickstart (`cp .env.example .env` + `docker compose -f infra/docker-compose.yml up --build`), dev mode, screenshots placeholder, links to docs/.

**Verify:** `docker compose -f infra/docker-compose.yml config -q` → exit 0. `python3 -c "import yaml,sys; yaml.safe_load(open('.github/workflows/ci.yml'))"` → exit 0. `cd e2e && npm install --silent` → exit 0.

**Commit:** `[T3] infra: dockerfiles, compose, CI, docs skeleton, e2e scaffold`

---

### Wave gate G1 (MAIN SESSION)
Merge `t1/backend-core`, `t2/frontend-store`, `t3/infra-docs` into main (disjoint dirs → expect clean merges; if conflict: only root-level files). Quick verify: `cd backend && mvn -q test`; `cd frontend && npm run build`; `docker compose -f infra/docker-compose.yml config -q`. Commit merge. Create `t4/backend-sync`, `t5/frontend-admin` from updated main.

---

### T4 — WB sync (AGENT A, branch `t4/backend-sync`, wave 2)

**Brief:** You are Agent A. Read plan §1, §3 (incl. WB mapping), §4, Task T4. Execute ONLY T4 on `t4/backend-sync`. You own `backend/**`.

**Steps:**
1. `WbSyncClient` interface + `MockWbSyncClient` (fixture JSON in `src/test/resources/wb-search-fixture.json`, 5 products) + `LiveWbSyncClient` (Spring `RestClient`, §3 endpoint, timeout 5s, on error → SyncRun FAILED with message).
2. `WbProductMapper` (fixture → Product; priceU→priceCents, currency RUB, externalId, upsert-by-externalId logic in service).
3. SyncService: create SyncRun(RUNNING) → `@Async` (enable `@EnableAsync`) fetch+upsert → update OK/FAILED + upsertedCount. Controllers per §3 (`POST /api/sync/run`, `GET /api/sync/runs`).
4. Tests: mapper unit test (fixture → expected Products), SyncService test (mock client → run transitions RUNNING→OK, count correct), controller @WebMvcTest (202 shape).
5. Live check (optional, if network allows): `WB_LIVE=true` curl run; if fails due to geo/shape — note in status, mock path must still pass.

**Verify:** `cd backend && mvn -q test` → BUILD SUCCESS. With dev postgres up: `curl -s -X POST localhost:8080/api/sync/run -H 'Content-Type: application/json' -d '{"source":"WB","limit":5}'` → SyncRun JSON; after ~2s `curl -s localhost:8080/api/sync/runs` → status OK, upsertedCount ≥ 1. `curl -s "localhost:8080/api/products?search=KELME"` still 200 (regression).

**Commit:** `[T4] WB sync: client, mapper, async SyncRun, tests`

---

### T5 — Admin panel (AGENT B, branch `t5/frontend-admin`, wave 2)

**Brief:** You are Agent B. Read plan §1, §3, §4, Task T5. Execute ONLY T5 on `t5/frontend-admin`. You own `frontend/**`.

**Steps:**
1. `/admin` dashboard: stat cards from `getStats()` (products, orders, revenue formatted, low stock), category breakdown bar (simple divs, no chart lib).
2. `/admin/products`: table (name, brand, category, price, stock, source), search, create/edit modal (form → POST/PUT, validation errors from §3 error format shown inline), delete with confirm.
3. `/admin/orders`: table + status dropdown → PATCH; order detail drawer (items, total, customer).
4. `/admin/sync`: "Запустить синхронизацию WB" button → `runSync()` → poll `getSyncRuns()` every 2s until terminal status; run history table.
5. Admin layout group `/admin` with sidebar nav; guard: none (demo).
6. Keep mock fallback working: with `NEXT_PUBLIC_USE_MOCK=true` all admin pages render from mocks.

**Verify:** `cd frontend && npm run build` → exit 0. Dev server (mock mode): `curl -s localhost:3000/admin | grep -io "admin"` 200; `/admin/products`, `/admin/orders`, `/admin/sync` return 200.

**Commit:** `[T5] frontend: admin dashboard, products CRUD, orders, sync UI`

---

### Wave gate G2 (MAIN SESSION)
Merge `t4/backend-sync`, `t5/frontend-admin` → main. Verify: `mvn -q test` (backend), `npm run build` (frontend). Commit.

---

### T6 — Integration (MAIN SESSION, ~1.5 h)

**Steps:**
1. `docker compose -f infra/docker-compose.yml down -v && up -d --build` (wait healthy).
2. Contract smoke (exact curls, check keys only):
   - `curl -s localhost:8080/api/products?size=5` → items[0] has id/sku/name/priceCents
   - `curl -s localhost:8080/api/stats` → productCount=20
   - `curl -s -X POST localhost:8080/api/sync/run -H 'Content-Type: application/json' -d '{"source":"WB"}'` → SyncRun
   - `curl -s -X POST localhost:8080/api/orders -H 'Content-Type: application/json' -d '{"customerName":"Тест","items":[{"productId":1,"qty":2}]}'` → Order with totalCents
   - `curl -s localhost:3000` → storefront HTML; `curl -s localhost:3000/admin` → 200
3. Fix wiring only (CORS, env URLs, standalone output, seed). Small fixes inline; structural → spawn fix-agent with exact error output.
4. Frontend in compose must use REAL api (NEXT_PUBLIC_USE_MOCK=false) — verify catalog shows seeded products through admin.
5. Commit `[T6] integration: compose stack wired, contract smoke green`.

**Verify:** all curls above pass; `docker compose ps` all healthy/running.

---

### T7 — E2E + final docs (AGENT C, from main, ~1.5 h)

**Brief:** You are Agent C. Read plan §1, §4, Task T7. Stack is already up (T6). You own `e2e/**`, `docs/**`.

**Steps:**
1. `e2e/`: Playwright specs — `catalog.spec.ts` (grid renders ≥20 products, search filters), `product.spec.ts` (detail + add to cart), `admin.spec.ts` (create product appears in table; change order status; trigger sync → OK run), `checkout.spec.ts` (cart → order → success number). Run `npx playwright install chromium` (chromium only).
2. `npx playwright test` → all green against localhost stack.
3. Docs final: `docs/architecture.md` complete (real data model, sync flow, decision log copy); `docs/ai-workflow.md` filled from `docs/status/*.md` (real log — the meta-showcase); `README.md` complete: description, stack, architecture diagram (mermaid), quickstart, dev mode, env vars, e2e instructions, "built with AI agents" section linking ai-workflow.md.
4. `docs/status/` kept as-is (evidence).

**Verify:** `cd e2e && npx playwright test` → exit 0, ≥4 specs pass. README renders (check mermaid block syntax).

**Commit:** `[T7] e2e green + final docs`

---

### T8 — Final verification & handoff (MAIN SESSION, ~30 min)

1. Fresh run: `docker compose -f infra/docker-compose.yml down -v && up -d --build` → all healthy.
2. Full suites: `mvn -q test` (backend), `npm run build` (frontend), `npx playwright test` (e2e).
3. `git log --oneline` → history shows [T0]…[T7]; tag `v0.1.0`.
4. Fill `docs/status/FINAL.md`: how to run, what each agent did, known gaps.
5. Handoff to user: repo path, run commands, demo script for Loom recording (open catalog → admin CRUD → sync → e2e), talking points mapped to vacancy requirements.

**Verify:** all three suites green from clean state; tag exists.

---

### T9 — Stretch (OPTIONAL, only if T8 green + time left)
Capacitor mobile app wrapping catalog (2 screens: list + detail) in `mobile/` (owner: Agent B, branch `t9/mobile`); Sentry DSN env stub; Grafana/Prometheus services in compose. Do NOT start unless user confirms.

## 6. Risks & mitigations

| Risk | Mitigation |
|------|------------|
| Maven not installed | T0 step 2 installs via brew |
| WB API shape drift / geo-block | Mock client default (`WB_SYNC_MOCK=true`), fixture-pinned mapper test |
| Next 15 + Node 26 mismatch | Docker uses node:22-alpine; local build verified in T2 |
| Flyway postgres-SQL breaks unit tests | Tests use mocked repos / @WebMvcTest, no DB; DB only via compose |
| Agent context blowup | §4 rules: single plan read, no code in replies, ≤15-line returns |
| Parallel git conflicts | Disjoint ownership + per-agent branches (§1, §2) |
| Playwright download slow | chromium only |
| Standalone output missing | T3 notes it; T6 fixes next.config if needed |

## 7. Definition of done

- Fresh clone → `docker compose -f infra/docker-compose.yml up --build` → storefront with 20 seeded products, admin CRUD works, WB sync (mock) produces OK SyncRun, e2e green.
- `mvn -q test`, `npm run build`, `npx playwright test` all pass from clean state.
- README + architecture + ai-workflow docs complete; status files present as workflow evidence.
- Git history with `[T#]` commits, tag `v0.1.0`.
