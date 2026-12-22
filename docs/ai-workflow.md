# AI Workflow Log

Журнал работы AI-агентов над MarketHub — **meta-showcase**: весь проект собран
процессом «task AI → review → test → ship», который показываем на вакансии ТГТ.
Заполняется **после каждой задачи** из `docs/status/agent-<x>.md`
(шаблон — `docs/status/templates.md`); хроника подкрепляется git-историей
(`[T#]`-коммиты) и статус-файлами (evidence, не удаляются).

## Process

1. **Plan** (main session): единый план-источник `docs/plans/2026-12-22-markethub.md`
   — frozen-контракт API (§3), владение файлами (§1), контекстные правила (§4).
2. **Wave-расписание** (§2): параллельные агенты в git-worktree'ах с непересекающимся
   владением → нулевые merge-конфликты; sequential-запуск (llama-server max threads=1).
   Wave 1: T1 backend / T2 storefront / T3 infra. Gate G1 → merge + quick verify.
   Wave 2: T4 WB-sync / T5 admin. Gate G2 → merge. T6 integration (main).
3. **Каждая задача** = бриф агенту (только план + свои файлы) → реализация →
   статус-файл (≤40 строк: Done / Verify / Deviations / Open questions) →
   возврат ≤15 строк мейн-сессии → handover-snapshot (§4b).
4. **Review/gate**: мейн-сессия проверяет verify-команды, чинит cross-cutting
   (напр. standalone-output frontend на G1 — коммит `3c9fb25`), открывает следующую волну.
5. **Ship**: T6 compose-интеграция + contract smoke → T7 e2e + финальные доки →
   T8 чистый прогон всех suites + тег.

## Log

| Date | Agent | Task | Prompt summary | Review findings | Fixes |
|------|-------|------|----------------|-----------------|-------|
| 2026-12-22 | main | T0 | scaffold monorepo + frozen plan/contract | — | — (`21aa65b`, `afd1bfa`) |
| 2026-12-22 | A | T1 | backend core: V1/V2 schema+seed, products/orders/stats/sync API, §3 error format, 10 tests | `mvn -q test` exit 0; curl-verified `/api/products`, `/api/stats`, 404 | sync-stub по плану (полный sync = T4); `NoResourceFound→404` добавлен; JAVA_HOME=openjdk@17 (system Java 27) (`d573852`) |
| 2026-12-22 | B | T2 | storefront: catalog/product/cart, typed API client + mock fallback, Russian UI | `npm run build` exit 0; `/`, `/product/1`, `/cart` → 200 | scaffold `page.tsx` удалён, Geist→system sans (принято) (`57d876e`) |
| 2026-12-22 | C | T3 | infra: Dockerfiles (backend/frontend), compose, CI, docs skeleton, e2e scaffold | `compose config -q` + CI yaml exit 0; playwright config loads | postgres host-port не публикуется (:5432 занят dev-контейнером); standalone-output не верифицируем до G1 → open question (`5fea59b`) |
| 2026-12-22 | main | G1 | merge t1/t2/t3 + quick verify | open question T3 подтвердилась: standalone output + `public/` не были проверены | `3c9fb25 [G1] frontend: enable standalone output for Docker runtime` |
| 2026-12-22 | A | T4 | WB sync: mock/live clients, §3 mapper, async SyncRun, 12 tests | `mvn -q test` 22/0; run→OK upsertedCount=5, upsert без дублей; live WB 403 (geo-block) → FAILED path exercised | query-term вынесен в конфиг `WB_SYNC_QUERY` (контракт не тронут); `SyncWorker` отдельным бином (@Async self-invocation не проксируется) (`79798cf`) |
| 2026-12-22 | B | T5 | admin: dashboard stats, products CRUD (modal, inline errors), orders status, sync UI + 2s polling | `npm run build` exit 0; `/admin*` → 200 | admin-guard отсутствует (demo); revenue рендерится как ₽ (в контракте нет currency у Order/Stats) (`6a6d466`, `ed48e8d`) |
| 2026-12-22 | main | G2+T6 | merge t4/t5; compose-интеграция, contract smoke | stack up: 20 seeded products, 5 orders, WB mock sync OK; frontend `NEXT_PUBLIC_USE_MOCK=false` против реального API | — (`63cc2df`, `c0390a9`, `67d716b`) |
| 2026-12-22 | C | T7 | e2e specs (catalog/product/admin/checkout) + финальные доки | `npx playwright test` → **8 passed, exit 0** (2 прогона); README/architecture/ai-workflow финальны | гонка mount-debounce каталога (сброс страницы через 300ms после mount) — обойдена в spec (`networkidle`), frontend не правил (ownership) |

## Evidence

- `docs/status/agent-a.md` (T4; T1 — в истории коммита `d573852`), `agent-b.md` (T2+T5),
  `agent-c.md` (T3, T7), `templates.md`.
- Git: `[T0]…[T7]`-коммиты + `[G1]/[G2]` merge-коммиты — каждый агент = ветка/worktree.
- `docs/status/FINAL.md` — заполняется на T8 (как запустить, что сделал каждый, known gaps).

## Instructions

1. После завершения задачи агент пишет `docs/status/agent-<x>.md` (4 секции).
2. Мейн-сессия (после каждого возврата агента, §4b плана) переносит строку в таблицу выше:
   - **Date** — дата возврата; **Agent** — A/B/C/main; **Task** — id задачи (T1…T9);
   - **Prompt summary** — 1 строка: что было поручено;
   - **Review findings** — что нашёл ревьюер/мейн-сессия (или `clean`);
   - **Fixes** — что исправлено follow-up'ом (или `—`).
3. Строки не удалять — только дополнять. Хроника = источник для ретро.