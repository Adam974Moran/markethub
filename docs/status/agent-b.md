# Agent B — status (T2 storefront, T5 admin)

## Done
### T2 — storefront (t2/frontend-store @ 57d876e)
- Next.js 15.5.31 scaffold; lib: types (§3 mirror), mock (20 products/5 orders/2 sync runs), api (12 exports, mock fallback via NEXT_PUBLIC_USE_MOCK), cart, format (₽/Br); Header/ProductCard/Pagination; pages / /product/[id] /cart; Russian UI, system sans.
### T5 — admin (t5/frontend-admin @ 6a6d466)
- `/admin` layout group + AdminSidebar (active-state nav, no guard); dashboard: 4 stat cards from getStats() + category breakdown bars (plain divs).
- `/admin/products`: table (name/brand/category/price/stock/source), debounced search, create/edit modal (client validation + §3 error `code: message` inline), delete with confirm.
- `/admin/orders`: table, status dropdown → updateOrderStatus (PATCH), row click → detail drawer (items/total/customer).
- `/admin/sync`: "Запустить синхронизацию WB" → runSync(); polls getSyncRuns() every 2s while RUNNING until terminal; run history table.

## Verify
T5 (plan commands):
```
$ cd frontend && npm run build
EXIT=0 — ✓ Compiled successfully · Linting and checking validity of types ✓
Routes (app): /admin /admin/products /admin/orders /admin/sync (static)
$ npm run dev (bg, mock) + curl status codes
/admin -> 200  /admin/products -> 200  /admin/orders -> 200  /admin/sync -> 200
grep -io "admin" on /admin: 20× admin, 6× Admin; storefront / /cart /product/1 -> 200; dev log clean
```
T2: build exit 0; / /product/1 /cart -> 200 (details in git history).

## Deviations
- T2: removed scaffold page.tsx (→ (store)/); Geist → system sans; cart totals grouped per currency.
- T5: revenue/order totals rendered as ₽ (contract has no currency on Order/Stats); delete confirm via window.confirm; admin product list fetched size=200, no pagination (demo).

## Open questions
- Order/Stats currency-less: revenue shown as ₽; revisit if BYN orders appear.
- Admin guard: none (demo, per plan).