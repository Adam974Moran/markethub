# MarketHub

Демо full-stack **витрины-маркетплейса** для ТГТ (маркетплейс товаров и услуг,
Беларусь): витрина с каталогом из двух источников — собственный каталог +
синхронизация с Wildberries — и админка для управления.

Проект собран за ~1 день параллельными AI-агентами по frozen-плану —
подробности в [docs/ai-workflow.md](docs/ai-workflow.md).

## Стек

| Слой | Технологии |
|------|------------|
| Backend | Java 17, Spring Boot 3.3 (Web, Data JPA, Validation), PostgreSQL 16, Flyway (schema + seed), JUnit 5 |
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, typed API client + mock fallback |
| Infra | Docker (multi-stage), docker compose, GitHub Actions CI, Playwright e2e |

## Архитектура

```mermaid
graph LR
    Browser -->|"HTTP :3000"| FE["frontend<br/>Next.js 15<br/>(витрина + админка)"]
    FE -->|"HTTP :8080/api<br/>(CORS: :3000)"| BE["backend<br/>Spring Boot 3<br/>REST + Flyway"]
    BE -->|JDBC| PG[("postgres 16<br/>volume pgdata")]
    BE -.->|"WB_LIVE=true (опц.)"| WB["Wildberries<br/>search API"]
```

Детали — в [docs/architecture.md](docs/architecture.md): data model (V1 DDL),
поток WB-синхронизации (mock/live клиент + async `SyncWorker`), API-контракт,
decision log D1–D7.

## Быстрый старт (Docker)

```bash
cp .env.example .env          # при необходимости поправить пароли
docker compose -f infra/docker-compose.yml up --build -d
docker compose -f infra/docker-compose.yml ps
```

| Сервис | URL |
|--------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080/api |
| PostgreSQL | внутри сети compose (host-порт намеренно не публикуется) |

Seed: 20 товаров (10× «Бытовая техника», 10× «Спорт и отдых») + 5 заказов
(по одному на статус). WB-синхронизация по умолчанию на mock-фикстуре
(`WB_SYNC_MOCK=true`): 5 WB-товаров, категория «кроссовки».

## Dev-режим (без Docker для приложения)

```bash
# 1. Postgres (dev-override публикует :5432)
docker compose -f infra/docker-compose.dev.yml up -d

# 2. Backend (нужен JDK 17: JAVA_HOME=/opt/homebrew/opt/openjdk@17)
cd backend && mvn spring-boot:run

# 3. Frontend
cd frontend && npm ci && npm run dev
```

`NEXT_PUBLIC_USE_MOCK=true` в окружении frontend — витрина/админка работают на
in-memory mock-данных без backend (typed API client переключается прозрачно).

## Переменные окружения

| Переменная | Где | Дефолт | Описание |
|------------|-----|--------|----------|
| `POSTGRES_PASSWORD` | compose | `pg2026x9q` | пароль postgres |
| `POSTGRES_DB` | compose | `markethub` | имя БД |
| `SPRING_DATASOURCE_URL` | backend / dev | `jdbc:postgresql://localhost:5432/markethub` | JDBC URL (compose: host `postgres`) |
| `SPRING_DATASOURCE_USERNAME` | backend | `postgres` | пользователь БД |
| `SPRING_DATASOURCE_PASSWORD` | backend | из `POSTGRES_PASSWORD` | пароль БД |
| `WB_SYNC_MOCK` | backend | `true` | mock-клиент WB (fixture) вместо live |
| `WB_LIVE` | backend | `false` | live-клиент WB (HTTP; из РБ возможен geo-block 403) |
| `WB_SYNC_QUERY` | backend | `кроссовки` | поисковый запрос синхронизации (term — в конфиге, не в контракте §3) |
| `WB_SEARCH_URL` | backend | `https://search.wb.ru/exactmatch/ru/common/v5/search` | endpoint WB search |
| `NEXT_PUBLIC_API_BASE` | frontend | `http://localhost:8080` | base URL backend API |
| `NEXT_PUBLIC_USE_MOCK` | frontend | unset (реальный API) | `true` → in-memory mock вместо API |

## E2E-тесты (Playwright)

Прогоняются против поднятого compose-стека (frontend :3000):

```bash
cd e2e
npm install
npx playwright install chromium   # один раз
npx playwright test               # 4 спека / 8 тестов, chromium
```

Спеки: `catalog` (пагинация ≥20 товаров, debounced-поиск), `product`
(детальная + add-to-cart), `admin` (создание товара, смена статуса заказа,
WB-синхронизация → OK-run), `checkout` (cart → order → success с номером).
Конфиг: `e2e/playwright.config.ts` (baseURL `http://localhost:3000`, без webServer).

## Built with AI agents

Проект построен процессом «AI-агенты + frozen-план + review-гейты»:

- **План-источник** — [docs/plans/2026-12-22-markethub.md](docs/plans/2026-12-22-markethub.md)
  (frozen-контракт API, владение файлами, wave-расписание).
- **Агенты** — A (backend: T1 core, T4 WB-sync), B (frontend: T2 витрина, T5 админка),
  C (infra/docs/e2e: T3, T7), main-сессия (T0, гейты G1/G2, T6 интеграция).
- **Журнал и ретро** — [docs/ai-workflow.md](docs/ai-workflow.md): лог задач,
  review-находки, фиксы; evidence — [docs/status/](docs/status/).

## Документация

- [docs/plans/2026-12-22-markethub.md](docs/plans/2026-12-22-markethub.md) — план-источник (frozen-контракт API §3)
- [docs/architecture.md](docs/architecture.md) — архитектура, data model, sync flow, decision log
- [docs/ai-workflow.md](docs/ai-workflow.md) — журнал AI-workflow (meta-showcase)
- [docs/status/](docs/status/) — статусы агентов (evidence по задачам)