# Agent C — T3 (t3/infra-docs)

## Done
- infra/Dockerfile.backend (multi-stage maven:3.9-eclipse-temurin-17 → eclipse-temurin:17-jre-alpine, EXPOSE 8080, java -jar; dep-cache via pom + go-offline)
- infra/Dockerfile.frontend (node:22-alpine, npm ci, NEXT_PUBLIC_USE_MOCK=false build; standalone runtime stage; ARG NEXT_PUBLIC_API_BASE)
- infra/docker-compose.yml (postgres:16-alpine + pgdata volume + healthcheck; backend env per .env.example + depends_on healthy; frontend :3000 + depends_on backend)
- .github/workflows/ci.yml (push/PR: backend mvn -q test; frontend npm ci && build; docker builds both images)
- docs/architecture.md, docs/ai-workflow.md (log table template), docs/status/templates.md (4-section template)
- e2e/: package.json (@playwright/test ^1.49), playwright.config.ts (baseURL :3000, chromium, no webServer), .gitignore
- Root README.md skeleton (quickstart, dev mode, screenshots placeholder, docs links)
- Commit: see `git log --oneline -1` (message: [T3] infra: dockerfiles, compose, CI, docs skeleton, e2e scaffold)

## Verify
```
$ docker compose -f infra/docker-compose.yml config -q   → exit 0
$ python3 -c "import yaml,sys; yaml.safe_load(open('.github/workflows/ci.yml'))" → exit 0
$ cd e2e && npm install --silent                          → exit 0
$ cd e2e && npx playwright test --list                    → "Total: 0 tests" (config loads; specs = T7)
```

## Deviations
- Compose postgres has NO host port mapping (dev infra-postgres-1 owns :5432; stack uses compose network).
- frontend/next.config standalone output NOT verified: frontend/ empty in this worktree (exists after G1). Dockerfile assumes `output: "standalone"` + `public/` dir — G1 must confirm or runtime stage needs fallback to `npm run start`.
- Task file list mentions docs/README-skeleton.md, but step 7 + parent brief say root README.md → wrote root README.md only.
- Dockerfile.backend assumes spring-boot repackage (single *.jar in target/); backend/ empty until G1 merge.

## Open questions
- G1: confirm frontend standalone output + public/ exist, else adjust Dockerfile.frontend runtime stage.
- G1: confirm backend jar is executable fat jar (spring-boot-maven-plugin repackage configured in T1).