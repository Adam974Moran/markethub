# MarketHub

Демо-проект по вакансии ТГТ: маркетплейс-витрина с каталогом товаров (синхронизация с WB + ручное управление), заказами, статистикой и админкой.

## Stack

| Слой | Технологии |
|------|------------|
| Backend | Java 17, Spring Boot (REST `/api`), PostgreSQL, Flyway |
| Frontend | Next.js (Node 22), TypeScript |
| E2E | Playwright (`e2e/`) |
| Infra | Docker, docker compose, GitHub Actions CI |

## Quickstart (Docker)

```bash
cp .env.example .env
docker compose -f infra/docker-compose.yml up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8080/api
- Postgres: volume `pgdata` (host-порт не публикуется — :5432 может быть занят dev-контейнером)

## Dev mode

```bash
# БД
docker compose -f infra/docker-compose.dev.yml up -d

# Backend (:8080)
cd backend && mvn spring-boot:run

# Frontend (:3000, mock-режим по умолчанию)
cd frontend && npm ci && npm run dev
```

Env-переменные: `.env.example` (`SPRING_DATASOURCE_*`, `WB_SYNC_MOCK`, `NEXT_PUBLIC_API_BASE`).

## Screenshots

_placeholder — витрина, карточка товара, админка, WB-sync (добавить в T7)._

## Docs

- [Architecture](docs/architecture.md) — обзор, C4, data model, sync flow
- [AI workflow log](docs/ai-workflow.md) — журнал агентов
- [Plan](docs/plans/2026-12-22-markethub.md) — план и контракт API
- [Status templates](docs/status/templates.md) — отчёты агентов