import type { Order, Product, SyncRun } from "./types";

// Mock data mirrors the Flyway V2 seed (plan §3):
// 20 products — 10× "Бытовая техника" (RAGEX, Electrolux, Beko),
// 10× "Спорт и отдых" (KELME, FN, Joma); prices 500–500000 kopecks;
// stock 0–50 with ≥2 items ≤3; sku RT-001… / SP-001…
// 5 orders (NEW/PAID/SHIPPED/DONE/CANCELLED), 1–3 items each.

export const seedProducts: Product[] = [
  { id: 1, sku: "RT-001", name: "Холодильник двухкамерный RB-43", brand: "RAGEX", category: "Бытовая техника", priceCents: 249900, currency: "BYN", stock: 7, imageUrl: null, source: "MANUAL", externalId: null, updatedAt: "2026-12-01T09:00:00Z" },
  { id: 2, sku: "RT-002", name: "Стиральная машина EWW1243", brand: "Electrolux", category: "Бытовая техника", priceCents: 179900, currency: "RUB", stock: 3, imageUrl: null, source: "WB", externalId: "wb-200002", updatedAt: "2026-12-02T09:00:00Z" },
  { id: 3, sku: "RT-003", name: "Микроволновая печь MEL 20481", brand: "Beko", category: "Бытовая техника", priceCents: 44900, currency: "RUB", stock: 12, imageUrl: null, source: "WB", externalId: "wb-200003", updatedAt: "2026-12-02T09:00:00Z" },
  { id: 4, sku: "RT-004", name: "Пылесос RV-2000", brand: "RAGEX", category: "Бытовая техника", priceCents: 29900, currency: "BYN", stock: 0, imageUrl: null, source: "MANUAL", externalId: null, updatedAt: "2026-12-03T09:00:00Z" },
  { id: 5, sku: "RT-005", name: "Чайник электрический KEK-3350", brand: "Electrolux", category: "Бытовая техника", priceCents: 7900, currency: "RUB", stock: 25, imageUrl: null, source: "WB", externalId: "wb-200005", updatedAt: "2026-12-03T09:00:00Z" },
  { id: 6, sku: "RT-006", name: "Тостер TMR 3600", brand: "Beko", category: "Бытовая техника", priceCents: 6500, currency: "RUB", stock: 2, imageUrl: null, source: "WB", externalId: "wb-200006", updatedAt: "2026-12-04T09:00:00Z" },
  { id: 7, sku: "RT-007", name: "Утюг паровой ST-5001", brand: "RAGEX", category: "Бытовая техника", priceCents: 4900, currency: "BYN", stock: 18, imageUrl: null, source: "MANUAL", externalId: null, updatedAt: "2026-12-04T09:00:00Z" },
  { id: 8, sku: "RT-008", name: "Мультиварка CDF 51132", brand: "Beko", category: "Бытовая техника", priceCents: 15900, currency: "RUB", stock: 9, imageUrl: null, source: "WB", externalId: "wb-200008", updatedAt: "2026-12-05T09:00:00Z" },
  { id: 9, sku: "RT-009", name: "Кондиционер ECS-CI07", brand: "Electrolux", category: "Бытовая техника", priceCents: 349900, currency: "RUB", stock: 4, imageUrl: null, source: "WB", externalId: "wb-200009", updatedAt: "2026-12-05T09:00:00Z" },
  { id: 10, sku: "RT-010", name: "Блендер чаша 1.5 л BL-700", brand: "RAGEX", category: "Бытовая техника", priceCents: 8900, currency: "BYN", stock: 31, imageUrl: null, source: "MANUAL", externalId: null, updatedAt: "2026-12-06T09:00:00Z" },
  { id: 11, sku: "SP-001", name: "Футболка вратарская Pro", brand: "KELME", category: "Спорт и отдых", priceCents: 5900, currency: "RUB", stock: 14, imageUrl: null, source: "WB", externalId: "wb-300011", updatedAt: "2026-12-06T09:00:00Z" },
  { id: 12, sku: "SP-002", name: "Набор мячей Match, 3 шт.", brand: "FN", category: "Спорт и отдых", priceCents: 7500, currency: "RUB", stock: 6, imageUrl: null, source: "WB", externalId: "wb-300012", updatedAt: "2026-12-07T09:00:00Z" },
  { id: 13, sku: "SP-003", name: "Кроссовки беговые Run", brand: "Joma", category: "Спорт и отдых", priceCents: 19900, currency: "RUB", stock: 11, imageUrl: null, source: "WB", externalId: "wb-300013", updatedAt: "2026-12-07T09:00:00Z" },
  { id: 14, sku: "SP-004", name: "Бутсы футбольные Superext FG", brand: "KELME", category: "Спорт и отдых", priceCents: 24900, currency: "RUB", stock: 1, imageUrl: null, source: "WB", externalId: "wb-300014", updatedAt: "2026-12-08T09:00:00Z" },
  { id: 15, sku: "SP-005", name: "Рюкзак спортивный Ruck 30 л", brand: "FN", category: "Спорт и отдых", priceCents: 8900, currency: "RUB", stock: 22, imageUrl: null, source: "WB", externalId: "wb-300015", updatedAt: "2026-12-08T09:00:00Z" },
  { id: 16, sku: "SP-006", name: "Куртка тренировочная Train", brand: "Joma", category: "Спорт и отдых", priceCents: 14900, currency: "RUB", stock: 8, imageUrl: null, source: "WB", externalId: "wb-300016", updatedAt: "2026-12-09T09:00:00Z" },
  { id: 17, sku: "SP-007", name: "Перчатки вратарские Grip", brand: "KELME", category: "Спорт и отдых", priceCents: 6900, currency: "RUB", stock: 0, imageUrl: null, source: "WB", externalId: "wb-300017", updatedAt: "2026-12-09T09:00:00Z" },
  { id: 18, sku: "SP-008", name: "Штаны тренировочные Flex", brand: "FN", category: "Спорт и отдых", priceCents: 9900, currency: "RUB", stock: 17, imageUrl: null, source: "WB", externalId: "wb-300018", updatedAt: "2026-12-10T09:00:00Z" },
  { id: 19, sku: "SP-009", name: "Носки спортивные, 3 пары", brand: "Joma", category: "Спорт и отдых", priceCents: 1900, currency: "RUB", stock: 40, imageUrl: null, source: "WB", externalId: "wb-300019", updatedAt: "2026-12-10T09:00:00Z" },
  { id: 20, sku: "SP-010", name: "Скакалка скоростная Speed Pro", brand: "FN", category: "Спорт и отдых", priceCents: 1500, currency: "RUB", stock: 28, imageUrl: null, source: "WB", externalId: "wb-300020", updatedAt: "2026-12-11T09:00:00Z" },
];

export const seedOrders: Order[] = [
  {
    id: 1, number: "ORD-1001", status: "NEW", customerName: "Иван Петров",
    totalCents: 2 * 7900 + 1900, createdAt: "2026-12-18T12:00:00Z",
    items: [
      { productId: 5, name: "Чайник электрический KEK-3350", qty: 2, priceCents: 7900 },
      { productId: 19, name: "Носки спортивные, 3 пары", qty: 1, priceCents: 1900 },
    ],
  },
  {
    id: 2, number: "ORD-1002", status: "PAID", customerName: "Мария Смирнова",
    totalCents: 249900 + 15900, createdAt: "2026-12-19T10:30:00Z",
    items: [
      { productId: 1, name: "Холодильник двухкамерный RB-43", qty: 1, priceCents: 249900 },
      { productId: 8, name: "Мультиварка CDF 51132", qty: 1, priceCents: 15900 },
    ],
  },
  {
    id: 3, number: "ORD-1003", status: "SHIPPED", customerName: "Алексей Козлов",
    totalCents: 19900 + 2 * 1500, createdAt: "2026-12-20T15:45:00Z",
    items: [
      { productId: 13, name: "Кроссовки беговые Run", qty: 1, priceCents: 19900 },
      { productId: 20, name: "Скакалка скоростная Speed Pro", qty: 2, priceCents: 1500 },
    ],
  },
  {
    id: 4, number: "ORD-1004", status: "DONE", customerName: "Ольга Соколова",
    totalCents: 44900 + 2 * 6500 + 14900, createdAt: "2026-12-21T09:15:00Z",
    items: [
      { productId: 3, name: "Микроволновая печь MEL 20481", qty: 1, priceCents: 44900 },
      { productId: 6, name: "Тостер TMR 3600", qty: 2, priceCents: 6500 },
      { productId: 16, name: "Куртка тренировочная Train", qty: 1, priceCents: 14900 },
    ],
  },
  {
    id: 5, number: "ORD-1005", status: "CANCELLED", customerName: "Дмитрий Волков",
    totalCents: 5900, createdAt: "2026-12-22T08:00:00Z",
    items: [{ productId: 11, name: "Футболка вратарская Pro", qty: 1, priceCents: 5900 }],
  },
];

export const seedSyncRuns: SyncRun[] = [
  { id: 2, source: "WB", status: "OK", startedAt: "2026-12-21T06:00:00Z", finishedAt: "2026-12-21T06:02:11Z", upsertedCount: 15, message: "Mock-синхронизация" },
  { id: 1, source: "WB", status: "FAILED", startedAt: "2026-12-20T06:00:00Z", finishedAt: "2026-12-20T06:00:40Z", upsertedCount: 0, message: "WB timeout (mock)" },
];