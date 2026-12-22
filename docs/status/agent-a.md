# Agent A — T4 WB sync (branch t4/backend-sync)

## Done
- `wb/` package: `WbSyncClient` interface; `MockWbSyncClient` (fixture `src/main/resources/wb-search-fixture.json`, 5 WB-shaped products — main/resources per T1 open item, needed at runtime); `LiveWbSyncClient` (Spring RestClient, §3 endpoint + `dest=-1257786`, 5s connect/read timeouts, errors → `WbSyncException` → SyncRun FAILED + message); `WbSearchResponse`/`WbProduct` records (unknown fields ignored).
- `WbSyncConfig`: WB_LIVE=true → live client, else WB_SYNC_MOCK=true (default) → mock. `application.yml`: `wb.sync.{mock,live,query,url}` env-driven (WB_SYNC_MOCK/WB_LIVE/WB_SYNC_QUERY/WB_SEARCH_URL).
- `WbProductMapper` per §3: name→name, brand→brand, salePriceU||priceU→priceCents (kopecks), currency=RUB, id→externalId, source=WB, category=query term, imageUrl best-effort/null. Upsert by externalId via new `ProductRepository.findByExternalId`.
- `SyncService` (stub replaced): creates SyncRun(RUNNING), captures RUNNING snapshot for the 202 payload, delegates to new `@Async` `SyncWorker` (`@EnableAsync` on app) → fetch+upsert → OK/FAILED + upsertedCount + finishedAt. `SyncController` unchanged (already 202 + desc list).

## Verify
```
mvn -q test → exit 0; Tests run: 22, Failures: 0, Errors: 0 (T1's 10 + new 12: mapper 3, sync 5, controller 4)
POST /api/sync/run {"source":"WB","limit":5} → 202 {"id":2,"status":"RUNNING","upsertedCount":0,...}
GET /api/sync/runs (+2.5s) → id=2 OK upsertedCount=5; re-run id=3 OK upsertedCount=5 (upsert by externalId, no dupes)
GET /api/products?search=KELME → 200 (regression)
WB_LIVE=true run id=4 → FAILED "WB search request failed: 403 Forbidden: [no body]" (geo-block; mock path green)
```

## Deviations
- Search query term: §3 request body has only source+limit → query term comes from config `wb.sync.query` (env WB_SYNC_QUERY, default "кроссовки"); category = that term. Contract unchanged, no §3 changelog line.
- Mappings beyond §3 list (entity requires non-null): sku="WB-"+externalId, stock=qty||0, priceCents=0 if both price fields absent (best-effort).
- Async worker is a separate bean (`SyncWorker`) — @Async self-invocation is not proxied; SyncService delegates to it.
- Live WB check: 403 from this network even with browser UA (geo-block, not shape) → exercised FAILED path in prod; fixture-pinned mock path is the verified one.

## Open questions
- Dev DB retains T1 stub run id=1 stuck RUNNING (historical, harmless).
- Live WB shape/geo: re-verify from RU/EU network or proxy when convenient.