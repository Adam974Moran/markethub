# Agent B — T2 Frontend storefront (branch t2/frontend-store)

## Done
- Scaffolded Next.js 15.5.31 (create-next-app@15, ts/tailwind/eslint/app/src-dir, `@/*` alias); deleted its `.git`.
- `src/lib/types.ts` — TS types mirroring §3 contract exactly (Product/Order/Page/Stats/SyncRun + request shapes).
- `src/lib/mock.ts` — 20 products (10× Бытовая техника RAGEX/Electrolux/Beko RT-001…, 10× Спорт и отдых KELME/FN/Joma SP-001…), prices 500–500000 kopecks, stock 0–50 with 5 items ≤3; 5 orders NEW/PAID/SHIPPED/DONE/CANCELLED, 1–3 items each; 2 sync runs.
- `src/lib/api.ts` — typed fetch client (`NEXT_PUBLIC_API_BASE`), all 12 exports (getProducts/getProduct/createProduct/updateProduct/deleteProduct/getOrders/getOrder/createOrder/updateOrderStatus/runSync/getSyncRuns/getStats), each with in-memory mock fallback (`NEXT_PUBLIC_USE_MOCK=true`); ApiError parses `{error:{code,message}}`.
- `src/lib/cart.tsx` — cart context, localStorage persistence (hydration-safe), add/setQty/remove/clear, totals.
- `src/lib/format.ts` — price formatting from kopecks (₽/Br by currency).
- Components: Header (Каталог/Корзина+badge/Админ), ProductCard (placeholder image, price, stock badge), Pagination.
- Pages under `src/app/(store)/`: `/` catalog (grid, 300ms debounced search, category chips, pagination size 12), `/product/[id]` (detail, qty selector, В корзину), `/cart` (line items, qty edit, totals per currency, checkout form → createOrder → success screen with order number).
- Layout: Russian UI (`lang="ru"`), system sans font, Tailwind v4; `frontend/.env.local` with `NEXT_PUBLIC_USE_MOCK=true` (gitignored via root `.env.local` rule).

## Verify
```
$ cd frontend && npm run build   # exit 0
✓ Compiled successfully · Linting and checking validity of types ✓
Route (app): / (static), /cart (static), /product/[id] (dynamic)
$ npm run dev (bg) + curl
Каталог: grep found (3 matches)
/ -> 200  /product/1 -> 200  /cart -> 200
dev server killed after verify
```

## Deviations
- Removed scaffold `src/app/page.tsx` (superseded by `(store)/page.tsx` to avoid `/` conflict).
- Replaced scaffold Geist Google-font with system sans stack (no network needed at build).
- Cart totals grouped per currency (cart can mix BYN/RUB items); Order has no currency field in frozen contract.

## Open questions
- Order.totalCents is currency-less in the contract; success screen displays it as ₽. Fine while seed is RUB-dominated; revisit if BYN orders appear.
- Admin link in header points to `/admin` (T5) — currently 404 until T5 lands.