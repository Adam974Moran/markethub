# AI Workflow Log

Журнал работы AI-агентов над MarketHub. Заполняется **после каждой задачи** из
`docs/status/agent-<x>.md` (шаблон — `docs/status/templates.md`).

## Log

| Date | Agent | Task | Prompt summary | Review findings | Fixes |
|------|-------|------|----------------|-----------------|-------|
| 2026-12-22 | main | T0 | scaffold + plan | — | — |
| 2026-12-22 | A | T1 | backend core | _pending_ | _pending_ |
| 2026-12-22 | B | T2 | storefront | _pending_ | _pending_ |
| 2026-12-22 | C | T3 | infra/CI/docs | _pending_ | _pending_ |

## Instructions

1. После завершения задачи агент пишет `docs/status/agent-<x>.md` (4 секции).
2. Мейн-сессия (после каждого возврата агента, §4b плана) переносит строку в таблицу выше:
   - **Date** — дата возврата;
   - **Agent** — A/B/C/main;
   - **Task** — id задачи (T1…T9);
   - **Prompt summary** — 1 строка: что было поручено;
   - **Review findings** — что нашёл ревьюер/мейн-сессия (или `clean`);
   - **Fixes** — что исправлено follow-up'ом (или `—`).
3. Строки не удалять — только дополнять. Хроника = источник для ретро.