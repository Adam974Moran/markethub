"use client";

import { useEffect, useState } from "react";
import { getOrders, updateOrderStatus } from "@/lib/api";
import type { Order, OrderStatus } from "@/lib/types";
import { formatPrice } from "@/lib/format";

const STATUSES: OrderStatus[] = ["NEW", "PAID", "SHIPPED", "DONE", "CANCELLED"];

const STATUS_LABEL: Record<OrderStatus, string> = {
  NEW: "Новый",
  PAID: "Оплачен",
  SHIPPED: "Отправлен",
  DONE: "Завершён",
  CANCELLED: "Отменён",
};

const STATUS_CLASS: Record<OrderStatus, string> = {
  NEW: "bg-blue-100 text-blue-700",
  PAID: "bg-violet-100 text-violet-700",
  SHIPPED: "bg-amber-100 text-amber-700",
  DONE: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-700",
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selected, setSelected] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    getOrders()
      .then((res) => {
        if (!cancelled) setOrders(res.items);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Не удалось загрузить заказы");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const changeStatus = async (order: Order, status: OrderStatus) => {
    setUpdatingId(order.id);
    try {
      const updated = await updateOrderStatus(order.id, status);
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      setSelected((cur) => (cur && cur.id === updated.id ? updated : cur));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Не удалось изменить статус");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <div className="py-10 text-center text-neutral-500">Загрузка заказов…</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Заказы</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Статусы меняются прямо в таблице; нажмите на строку — детали заказа
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="mt-6 rounded-lg border border-neutral-200 bg-white px-4 py-10 text-center text-neutral-500">
          Заказов пока нет
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-neutral-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-left text-xs uppercase tracking-wide text-neutral-500">
                <th className="px-4 py-3">Заказ</th>
                <th className="px-4 py-3">Покупатель</th>
                <th className="px-4 py-3">Сумма</th>
                <th className="px-4 py-3">Дата</th>
                <th className="px-4 py-3">Статус</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr
                  key={o.id}
                  onClick={() => setSelected(o)}
                  className="cursor-pointer border-b border-neutral-100 last:border-0 hover:bg-neutral-50"
                >
                  <td className="px-4 py-3 font-medium text-neutral-900">{o.number}</td>
                  <td className="px-4 py-3">{o.customerName}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatPrice(o.totalCents, "RUB")}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-neutral-500">{formatDate(o.createdAt)}</td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_CLASS[o.status]}`}
                      >
                        {STATUS_LABEL[o.status]}
                      </span>
                      <select
                        aria-label={`Статус заказа ${o.number}`}
                        value={o.status}
                        disabled={updatingId === o.id}
                        onChange={(e) => void changeStatus(o, e.target.value as OrderStatus)}
                        className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs outline-none focus:border-neutral-500"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {STATUS_LABEL[s]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-20" role="dialog" aria-modal="true" aria-label={`Заказ ${selected.number}`}>
          <div className="absolute inset-0 bg-black/40" onClick={() => setSelected(null)} />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col overflow-y-auto bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-neutral-200 p-5">
              <div>
                <div className="text-lg font-bold">{selected.number}</div>
                <div className="text-sm text-neutral-500">{formatDate(selected.createdAt)}</div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Закрыть"
                className="rounded-md px-2 py-1 text-neutral-500 hover:bg-neutral-100"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 space-y-5 p-5">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Покупатель</div>
                <div className="mt-1 text-sm font-medium">{selected.customerName}</div>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Статус</div>
                <div className="mt-1">
                  <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_CLASS[selected.status]}`}>
                    {STATUS_LABEL[selected.status]}
                  </span>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Позиции</div>
                <ul className="mt-2 space-y-2">
                  {selected.items.map((it) => (
                    <li key={it.productId} className="flex items-center justify-between gap-3 rounded-lg border border-neutral-200 px-3 py-2 text-sm">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{it.name}</span>
                        <span className="text-xs text-neutral-500">
                          {it.qty} × {formatPrice(it.priceCents, "RUB")}
                        </span>
                      </span>
                      <span className="whitespace-nowrap font-semibold">
                        {formatPrice(it.qty * it.priceCents, "RUB")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between border-t border-neutral-200 pt-4">
                <span className="text-sm text-neutral-500">Итого</span>
                <span className="text-lg font-bold">{formatPrice(selected.totalCents, "RUB")}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}