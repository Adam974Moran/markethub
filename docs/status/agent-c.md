# Agent C — T3 (t3/infra-docs) + T7 (t7/e2e-docs)

## T3 — Done
- infra/Dockerfile.backend (multi-stage maven:3.9-temurin-17 → JRE-alpine, dep cache) + Dockerfile.frontend (node:22-alpine, standalone runtime, USE_MOCK=false)
- infra/docker-compose.yml (postgres healthcheck + pgdata volume, backend, frontend :3000) + .github/workflows/ci.yml (test/build/docker)
- docs skeleton (architecture, ai-workflow, templates), e2e scaffold (:3000, chromium, no webServer), README skeleton

## T3 — Verify
`compose config -q` → 0 · ci.yml yaml-parse → 0 · `playwright --list` → 0 tests (config loads)

## T3 — Deviations / Open questions
- compose postgres: no host port (dev :5432 occupied); frontend standalone output unverified at T3 (frontend/ empty) → confirmed G1 `3c9fb25`
- backend jar = spring-boot repackage fat jar assumption → confirmed T6

## T7 — Done
- e2e/tests (4 specs / 8 tests): catalog (pagination ≥20 via href walk + API cross-check; debounced search strict filter), product (seeded detail data; add-to-cart button + header badge), admin (create→table→delete; order NEW→PAID; WB sync → OK run via API), checkout (cart→order→success screen, ORD- number, API cross-check)
- docs/architecture.md final: real V1 DDL + relations, sync sequence (mock/live clients, @Async SyncWorker, upsert by externalId), decision log D1–D7, API surface
- docs/ai-workflow.md: real log table T0–T7 incl. review findings + G1 fix; process/evidence sections
- README.md final: stack, mermaid diagram, compose quickstart, dev mode, env vars table (11 vars), e2e instructions, AI-agents section
- `npx playwright install chromium` + `npm install` in e2e/

## T7 — Verify
```
$ cd e2e && npx playwright test → 8 passed (4 specs), exit 0 — two consecutive runs
```

## T7 — Deviations
- catalog spec waits `networkidle`: frontend mount-time search debounce (300ms) calls setPage(0) — a pagination click inside that window reverts to page 1. Frontend not edited (ownership); workaround in spec, flag for retro
- T1 status evidence was overwritten in agent-a.md by T4 (≤40-line rule) — cited from git (`d573852`) in ai-workflow.md

## T7 — Open questions
- none (T8: clean full-suite run + FINAL.md)