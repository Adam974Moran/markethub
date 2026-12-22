"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, createProduct, deleteProduct, getProducts, updateProduct } from "@/lib/api";
import type { Currency, Product, ProductCreate, ProductSource } from "@/lib/types";
import { formatPrice } from "@/lib/format";

const PAGE_SIZE = 200;
const SEARCH_DEBOUNCE_MS = 300;

const SOURCE_LABEL: Record<ProductSource, string> = { WB: "WB", MANUAL: "Вручную" };

type FormState = {
  sku: string;
  name: string;
  brand: string;
  category: string;
  price: string; // в единицах валюты, например "2499.00"
  currency: Currency;
  stock: string;
  imageUrl: string;
};

const EMPTY_FORM: FormState = {
  sku: "",
  name: "",
  brand: "",
  category: "",
  price: "",
  currency: "RUB",
  stock: "",
  imageUrl: "",
};

const INPUT_CLASS =
  "w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-500";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async (q: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getProducts({ search: q || undefined, page: 0, size: PAGE_SIZE });
      setProducts(res.items);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Не удалось загрузить товары");
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced search.
  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    void load(search);
  }, [search, load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      sku: p.sku,
      name: p.name,
      brand: p.brand,
      category: p.category,
      price: (p.priceCents / 100).toFixed(2),
      currency: p.currency,
      stock: String(p.stock),
      imageUrl: p.imageUrl ?? "",
    });
    setFormError(null);
    setModalOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceCents = Math.round(Number.parseFloat(form.price.replace(",", ".")) * 100);
    const stock = Number.parseInt(form.stock, 10);
    if (!form.sku.trim() || !form.name.trim() || !form.brand.trim() || !form.category.trim()) {
      setFormError("Заполните все обязательные поля");
      return;
    }
    if (!Number.isFinite(priceCents) || priceCents < 0) {
      setFormError("Цена должна быть числом ≥ 0");
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setFormError("Остаток должен быть целым числом ≥ 0");
      return;
    }
    const data: ProductCreate = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      brand: form.brand.trim(),
      category: form.category.trim(),
      priceCents,
      currency: form.currency,
      stock,
      imageUrl: form.imageUrl.trim() || null,
    };
    setSubmitting(true);
    setFormError(null);
    try {
      if (editing) {
        await updateProduct(editing.id, data);
      } else {
        await createProduct(data);
      }
      setModalOpen(false);
      await load(search);
    } catch (err: unknown) {
      // §3 error format: { error: { code, message } } -> inline
      setFormError(err instanceof ApiError ? `${err.code}: ${err.message}` : err instanceof Error ? err.message : "Не удалось сохранить товар");
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (p: Product) => {
    if (!window.confirm(`Удалить товар «${p.name}» (${p.sku})?`)) return;
    try {
      await deleteProduct(p.id);
      await load(search);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Не удалось удалить товар");
    }
  };

  const set = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }));

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Товары</h1>
          <p className="mt-1 text-sm text-neutral-500">Создание, редактирование и удаление</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          + Добавить товар
        </button>
      </div>

      <input
        type="search"
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
        placeholder="Поиск: название, бренд, артикул…"
        className="mb-4 w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-500 sm:max-w-sm"
      />

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-10 text-center text-neutral-500">Загрузка товаров…</div>
      ) : products.length === 0 ? (
        <div className="rounded-lg border border-neutral-200 bg-white px-4 py-10 text-center text-neutral-500">
          Товары не найдены
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-left text-xs uppercase tracking-wide text-neutral-500">
                <th className="px-4 py-3">Название</th>
                <th className="px-4 py-3">Бренд</th>
                <th className="px-4 py-3">Категория</th>
                <th className="px-4 py-3">Цена</th>
                <th className="px-4 py-3">Остаток</th>
                <th className="px-4 py-3">Источник</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-neutral-100 last:border-0">
                  <td className="px-4 py-3">
                    <div className="font-medium text-neutral-900">{p.name}</div>
                    <div className="text-xs text-neutral-400">{p.sku}</div>
                  </td>
                  <td className="px-4 py-3">{p.brand}</td>
                  <td className="px-4 py-3">{p.category}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatPrice(p.priceCents, p.currency)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                        p.stock <= 3 ? "bg-red-100 text-red-700" : "bg-neutral-100 text-neutral-700"
                      }`}
                    >
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                        p.source === "WB" ? "bg-violet-100 text-violet-700" : "bg-neutral-100 text-neutral-700"
                      }`}
                    >
                      {SOURCE_LABEL[p.source]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="mr-2 rounded-md px-2 py-1 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
                    >
                      Изменить
                    </button>
                    <button
                      type="button"
                      onClick={() => void remove(p)}
                      className="rounded-md px-2 py-1 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      Удалить
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-20 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => !submitting && setModalOpen(false)}
          />
          <div className="relative w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold">
              {editing ? `Товар: ${editing.name}` : "Новый товар"}
            </h2>
            <form onSubmit={submit} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="p-sku" className="mb-1 block text-sm font-medium">Артикул *</label>
                  <input id="p-sku" required value={form.sku} onChange={(e) => set({ sku: e.target.value })} className={INPUT_CLASS} />
                </div>
                <div>
                  <label htmlFor="p-brand" className="mb-1 block text-sm font-medium">Бренд *</label>
                  <input id="p-brand" required value={form.brand} onChange={(e) => set({ brand: e.target.value })} className={INPUT_CLASS} />
                </div>
              </div>
              <div>
                <label htmlFor="p-name" className="mb-1 block text-sm font-medium">Название *</label>
                <input id="p-name" required value={form.name} onChange={(e) => set({ name: e.target.value })} className={INPUT_CLASS} />
              </div>
              <div>
                <label htmlFor="p-category" className="mb-1 block text-sm font-medium">Категория *</label>
                <input id="p-category" required value={form.category} onChange={(e) => set({ category: e.target.value })} className={INPUT_CLASS} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="p-price" className="mb-1 block text-sm font-medium">Цена *</label>
                  <input id="p-price" required inputMode="decimal" value={form.price} onChange={(e) => set({ price: e.target.value })} className={INPUT_CLASS} />
                </div>
                <div>
                  <label htmlFor="p-currency" className="mb-1 block text-sm font-medium">Валюта</label>
                  <select id="p-currency" value={form.currency} onChange={(e) => set({ currency: e.target.value as Currency })} className={INPUT_CLASS}>
                    <option value="RUB">RUB (₽)</option>
                    <option value="BYN">BYN (Br)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="p-stock" className="mb-1 block text-sm font-medium">Остаток *</label>
                  <input id="p-stock" required inputMode="numeric" value={form.stock} onChange={(e) => set({ stock: e.target.value })} className={INPUT_CLASS} />
                </div>
              </div>
              <div>
                <label htmlFor="p-image" className="mb-1 block text-sm font-medium">Ссылка на изображение</label>
                <input id="p-image" value={form.imageUrl} onChange={(e) => set({ imageUrl: e.target.value })} className={INPUT_CLASS} placeholder="https://…" />
              </div>

              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-neutral-300"
                >
                  {submitting ? "Сохраняем…" : "Сохранить"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}