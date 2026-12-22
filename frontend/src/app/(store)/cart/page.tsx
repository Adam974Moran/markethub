"use client";

import { useState } from "react";
import Link from "next/link";
import { createOrder } from "@/lib/api";
import type { Currency, Order } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/lib/cart";

const SYMBOL: Record<Currency, string> = { RUB: "₽", BYN: "Br" };

export default function CartPage() {
  const { items, ready, totalCents, setQty, remove, clear } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Order | null>(null);

  // Totals grouped by currency (cart may mix BYN/RUB items).
  const byCurrency = new Map<Currency, number>();
  for (const it of items) {
    byCurrency.set(it.currency, (byCurrency.get(it.currency) ?? 0) + it.qty * it.priceCents);
  }
  const totals = [...byCurrency.entries()];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || items.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const order = await createOrder({
        customerName: customerName.trim(),
        items: items.map((it) => ({ productId: it.productId, qty: it.qty })),
      });
      setPlaced(order);
      clear();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось оформить заказ");
    } finally {
      setSubmitting(false);
    }
  };

  if (!ready) {
    return <div className="py-20 text-center text-neutral-500">Загрузка корзины…</div>;
  }

  if (placed) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <div className="text-4xl" aria-hidden>
          ✅
        </div>
        <h1 className="mt-3 text-xl font-bold text-emerald-900">Заказ оформлен!</h1>
        <p className="mt-2 text-emerald-800">
          Номер заказа: <span className="font-semibold">{placed.number}</span>
          <br />
          Сумма: {formatPrice(placed.totalCents, "RUB")}
        </p>
        <p className="mt-1 text-sm text-emerald-700">
          Менеджер свяжется с вами для подтверждения.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Вернуться в каталог
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-20 text-center">
        <div className="text-4xl" aria-hidden>
          🛒
        </div>
        <div className="mt-3 text-lg font-medium">Корзина пуста</div>
        <Link href="/" className="mt-2 inline-block text-sm text-emerald-700 hover:underline">
          ← Перейти в каталог
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Корзина</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        <ul className="space-y-3">
          {items.map((it) => (
            <li
              key={it.productId}
              className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-4"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-xl" aria-hidden>
                📦
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/product/${it.productId}`}
                  className="block truncate text-sm font-medium hover:underline"
                >
                  {it.name}
                </Link>
                <div className="text-xs text-neutral-500">
                  {formatPrice(it.priceCents, it.currency)} / шт.
                </div>
              </div>
              <div className="flex items-center rounded-lg border border-neutral-300">
                <button
                  type="button"
                  className="px-2.5 py-1 text-neutral-600 hover:bg-neutral-100"
                  onClick={() => setQty(it.productId, it.qty - 1)}
                  aria-label={`Уменьшить количество: ${it.name}`}
                >
                  −
                </button>
                <span className="w-8 text-center text-sm">{it.qty}</span>
                <button
                  type="button"
                  className="px-2.5 py-1 text-neutral-600 hover:bg-neutral-100"
                  onClick={() => setQty(it.productId, it.qty + 1)}
                  aria-label={`Увеличить количество: ${it.name}`}
                >
                  +
                </button>
              </div>
              <div className="w-28 text-right text-sm font-semibold">
                {formatPrice(it.qty * it.priceCents, it.currency)}
              </div>
              <button
                type="button"
                onClick={() => remove(it.productId)}
                className="text-neutral-400 hover:text-red-600"
                aria-label={`Удалить: ${it.name}`}
                title="Удалить"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-xl border border-neutral-200 bg-white p-5">
          <h2 className="text-base font-semibold">Итого</h2>
          <dl className="mt-3 space-y-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-neutral-500">Товары ({items.length})</dt>
              <dd>
                {totals.map(([cur, sum]) => (
                  <div key={cur}>
                    {sum.toLocaleString("ru-RU", { minimumFractionDigits: 2 })} {SYMBOL[cur]}
                  </div>
                ))}
              </dd>
            </div>
            <div className="flex justify-between border-t border-neutral-200 pt-2 text-base font-semibold">
              <dt>К оплате</dt>
              <dd>
                {totals.map(([cur, sum]) => (
                  <div key={cur}>
                    {sum.toLocaleString("ru-RU", { minimumFractionDigits: 2 })} {SYMBOL[cur]}
                  </div>
                ))}
              </dd>
            </div>
          </dl>

          <form onSubmit={submit} className="mt-5 space-y-3">
            <label htmlFor="customerName" className="block text-sm font-medium">
              Ваше имя
            </label>
            <input
              id="customerName"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Иван Петров"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-500"
            />
            {error && <div className="text-sm text-red-600">{error}</div>}
            <button
              type="submit"
              disabled={submitting || !customerName.trim() || totalCents <= 0}
              className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-neutral-300"
            >
              {submitting ? "Оформляем…" : "Оформить заказ"}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}