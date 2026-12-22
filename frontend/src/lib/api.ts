import { seedOrders, seedProducts, seedSyncRuns } from "./mock";
import type {
  Order,
  OrderCreate,
  OrderStatus,
  Page,
  Product,
  ProductCreate,
  ProductListParams,
  Stats,
  SyncRun,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8080";
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
  });
  if (!res.ok) {
    let code = `HTTP_${res.status}`;
    let message = res.statusText;
    try {
      const body = (await res.json()) as { error?: { code?: string; message?: string } };
      if (body.error?.code) code = body.error.code;
      if (body.error?.message) message = body.error.message;
    } catch {
      // non-JSON error body — keep defaults
    }
    throw new ApiError(code, message, res.status);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

function qs(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

// ---------------------------------------------------------------------------
// Mock store (in-memory, seeded from Flyway V2 seed shapes)
// ---------------------------------------------------------------------------

let mockProducts: Product[] = [...seedProducts];
let mockOrders: Order[] = [...seedOrders];
let mockSyncRuns: SyncRun[] = [...seedSyncRuns];

function paginate<T>(items: T[], page: number, size: number): Page<T> {
  return {
    items: items.slice(page * size, page * size + size),
    total: items.length,
    page,
    size,
  };
}

function nowIso(): string {
  return new Date().toISOString();
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

export async function getProducts(params: ProductListParams = {}): Promise<Page<Product>> {
  const { search, category, page = 0, size = 20 } = params;
  if (USE_MOCK) {
    const q = (search ?? "").trim().toLowerCase();
    let items = mockProducts;
    if (q) {
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q),
      );
    }
    if (category) items = items.filter((p) => p.category === category);
    return paginate(items, page, size);
  }
  return request<Page<Product>>(
    `/api/products${qs({ search, category, page, size })}`,
  );
}

export async function getProduct(id: number): Promise<Product | null> {
  if (USE_MOCK) {
    return mockProducts.find((p) => p.id === id) ?? null;
  }
  try {
    return await request<Product>(`/api/products/${id}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function createProduct(data: ProductCreate): Promise<Product> {
  if (USE_MOCK) {
    const id = Math.max(0, ...mockProducts.map((p) => p.id)) + 1;
    const product: Product = { ...data, id, source: "MANUAL", externalId: null, updatedAt: nowIso() };
    mockProducts = [...mockProducts, product];
    return product;
  }
  return request<Product>("/api/products", { method: "POST", body: JSON.stringify(data) });
}

export async function updateProduct(id: number, data: ProductCreate): Promise<Product> {
  if (USE_MOCK) {
    const existing = mockProducts.find((p) => p.id === id);
    if (!existing) throw new ApiError("NOT_FOUND", `Продукт ${id} не найден`, 404);
    const updated: Product = { ...existing, ...data, updatedAt: nowIso() };
    mockProducts = mockProducts.map((p) => (p.id === id ? updated : p));
    return updated;
  }
  return request<Product>(`/api/products/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export async function deleteProduct(id: number): Promise<void> {
  if (USE_MOCK) {
    mockProducts = mockProducts.filter((p) => p.id !== id);
    return;
  }
  await request<void>(`/api/products/${id}`, { method: "DELETE" });
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export async function getOrders(status?: OrderStatus): Promise<Page<Order>> {
  if (USE_MOCK) {
    const items = status ? mockOrders.filter((o) => o.status === status) : mockOrders;
    return paginate(items, 0, Math.max(items.length, 1));
  }
  return request<Page<Order>>(`/api/orders${qs({ status })}`);
}

export async function getOrder(id: number): Promise<Order | null> {
  if (USE_MOCK) {
    return mockOrders.find((o) => o.id === id) ?? null;
  }
  try {
    return await request<Order>(`/api/orders/${id}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function createOrder(data: OrderCreate): Promise<Order> {
  if (USE_MOCK) {
    // Server-side behavior: names/prices/total are computed from products.
    const items = data.items.map(({ productId, qty }) => {
      const p = mockProducts.find((pr) => pr.id === productId);
      if (!p) throw new ApiError("NOT_FOUND", `Продукт ${productId} не найден`, 404);
      return { productId, name: p.name, qty, priceCents: p.priceCents };
    });
    const id = Math.max(0, ...mockOrders.map((o) => o.id)) + 1;
    const order: Order = {
      id,
      number: `ORD-${1000 + id}`,
      status: "NEW",
      customerName: data.customerName,
      totalCents: items.reduce((sum, it) => sum + it.qty * it.priceCents, 0),
      createdAt: nowIso(),
      items,
    };
    mockOrders = [...mockOrders, order];
    return order;
  }
  return request<Order>("/api/orders", { method: "POST", body: JSON.stringify(data) });
}

export async function updateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
  if (USE_MOCK) {
    const existing = mockOrders.find((o) => o.id === id);
    if (!existing) throw new ApiError("NOT_FOUND", `Заказ ${id} не найден`, 404);
    const updated: Order = { ...existing, status };
    mockOrders = mockOrders.map((o) => (o.id === id ? updated : o));
    return updated;
  }
  return request<Order>(`/api/orders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

// ---------------------------------------------------------------------------
// Sync & stats
// ---------------------------------------------------------------------------

export async function runSync(source: "WB" = "WB", limit = 20): Promise<SyncRun> {
  if (USE_MOCK) {
    const run: SyncRun = {
      id: Math.max(0, ...mockSyncRuns.map((r) => r.id)) + 1,
      source,
      status: "OK",
      startedAt: nowIso(),
      finishedAt: nowIso(),
      upsertedCount: 0,
      message: `Mock-синхронизация (limit=${limit})`,
    };
    mockSyncRuns = [run, ...mockSyncRuns];
    return run;
  }
  return request<SyncRun>("/api/sync/run", {
    method: "POST",
    body: JSON.stringify({ source, limit }),
  });
}

export async function getSyncRuns(): Promise<SyncRun[]> {
  if (USE_MOCK) return [...mockSyncRuns];
  return request<SyncRun[]>("/api/sync/runs");
}

export async function getStats(): Promise<Stats> {
  if (USE_MOCK) {
    const byCategory = new Map<string, number>();
    for (const p of mockProducts) {
      byCategory.set(p.category, (byCategory.get(p.category) ?? 0) + 1);
    }
    return {
      productCount: mockProducts.length,
      orderCount: mockOrders.length,
      revenueCents: mockOrders
        .filter((o) => o.status !== "CANCELLED")
        .reduce((sum, o) => sum + o.totalCents, 0),
      lowStockCount: mockProducts.filter((p) => p.stock <= 3).length,
      byCategory: [...byCategory.entries()].map(([category, count]) => ({ category, count })),
    };
  }
  return request<Stats>("/api/stats");
}