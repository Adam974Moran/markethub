// Types mirror the frozen API contract (plan §3) exactly.

export type Currency = "BYN" | "RUB";
export type OrderStatus = "NEW" | "PAID" | "SHIPPED" | "DONE" | "CANCELLED";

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
export type ProductCreate = Omit<Product, "id" | "updatedAt">;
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