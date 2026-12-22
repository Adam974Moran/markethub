"use client";

import { useEffect, useMemo, useState } from "react";
import { getProducts } from "@/lib/api";
import type { Page, Product } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";
import { Pagination } from "@/components/Pagination";

const PAGE_SIZE = 12;
const SEARCH_DEBOUNCE_MS = 300;

export default function CatalogPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  const [data, setData] = useState<Page<Product> | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounced search: input -> committed query after 300ms idle.
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(0);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Load distinct categories once (for filter chips).
  useEffect(() => {
    let cancelled = false;
    getProducts({ page: 0, size: 200 })
      .then((res) => {
        if (cancelled) return;
        const uniq = [...new Set(res.items.map((p) => p.category))].sort();
        setCategories(uniq);
      })
      .catch(() => {
        // chips are optional; ignore
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch current page whenever filters change.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getProducts({
      search: search || undefined,
      category: category ?? undefined,
      page,
      size: PAGE_SIZE,
    })
      .then((res) => {
        if (cancelled) return;
        setData(res);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Не удалось загрузить каталог");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [search, category, page]);

  const chips = useMemo(() => [null, ...categories], [categories]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Каталог</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Товары из магазина и Wildberries
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Поиск: название, бренд, артикул…"
          className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-500 sm:max-w-sm"
        />
        <div className="flex flex-wrap gap-2">
          {chips.map((cat) => {
            const active = cat === category;
            return (
              <button
                key={cat ?? "all"}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(0);
                }}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-neutral-900 text-white"
                    : "bg-white text-neutral-700 ring-1 ring-neutral-300 hover:bg-neutral-100"
                }`}
              >
                {cat ?? "Все"}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-xl border border-neutral-200 bg-neutral-100"
            />
          ))}
        </div>
      ) : data && data.items.length === 0 ? (
        <div className="rounded-lg border border-neutral-200 bg-white px-4 py-10 text-center text-neutral-500">
          Ничего не найдено. Попробуйте изменить запрос.
        </div>
      ) : (
        data && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <Pagination
              page={data.page}
              size={data.size}
              total={data.total}
              onPageChange={setPage}
            />
          </>
        )
      )}
    </div>
  );
}