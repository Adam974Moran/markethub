// Types mirror the frozen API contract (plan §3) exactly.

export type Currency = "BYN" | "RUB";
export type ProductSource = "WB" | "MANUAL";
export type OrderStatus = "NEW" | "PAID" | "SHIPPED" | "DONE" | "CANCELLED";
export type SyncStatus = "RUNNING" | "OK" | "FAILED";

export interface Product {
  id: number;
  sku: string;
  name: string;
  brand: string;
  category: string;
  priceCents: number;
  currency: Currency;
  stock: number;
  imageUrl: string | null;
  source: ProductSource;
  externalId: string | null;
  updatedAt: string; // ISO-8601
}

export interface OrderItem {
  productId: number;
  name: string;
  qty: number;
  priceCents: number;
}

export interface Order {
  id: number;
  number: string;
  status: OrderStatus;
  customerName: string;
  totalCents: number;
  createdAt: string;
  items: OrderItem[];
}

export interface SyncRun {
  id: number;
  source: "WB";
  status: SyncStatus;
  startedAt: string;
  finishedAt: string | null;
  upsertedCount: number;
  message: string | null;
}

export interface Stats {
  productCount: number;
  orderCount: number;
  revenueCents: number;
  lowStockCount: number;
  byCategory: { category: string; count: number }[];
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
}

// Request/response shapes per §3 endpoints table.
export type ProductCreate = Omit<Product, "id" | "updatedAt" | "source" | "externalId">;
export type ProductListParams = {
  search?: string;
  category?: string;
  page?: number;
  size?: number;
};
export type OrderCreate = {
  customerName: string;
  items: { productId: number; qty: number }[];
};