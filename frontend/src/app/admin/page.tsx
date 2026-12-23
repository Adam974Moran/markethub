"use client";

import { useEffect, useState } from "react";
import { getStats } from "@/lib/api";
import type { Stats } from "@/lib/types";
import { formatPrice } from "@/lib/format";

function StatCard({
  label,
  value,
  hint,
  alert,
}: {
  label: string;
  value: string;
  hint?: string;
  alert?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border bg-white p-5 ${
        alert ? "border-red-200" : "border-neutral-200"
      }`}
    >
      <div className="text-sm text-neutral-500">{label}</div>
      <div
        className={`mt-1 text-2xl font-bold ${alert ? "text-red-600" : "text-neutral-900"}`}
      >
        {value}
      </div>
      {hint && <div className="mt-1 text-xs text-neutral-400">{hint}</div>}
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getStats()
      .then((s) => {
        if (!cancelled) setStats(s);
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Не удалось загрузить статистику");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (!stats) {
    return <div className="py-10 text-center text-neutral-500">Загрузка статистики…</div>;
  }

  const maxCategoryCount = Math.max(1, ...stats.byCategory.map((c) => c.count));

  return (
    <div>
      <h1 className="text-2xl font-bold">Дашборд</h1>
      <p className="mt-1 text-sm text-neutral-500">Ключевые показатели магазина</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Товары" value={String(stats.productCount)} />
        <StatCard label="Заказы" value={String(stats.orderCount)} />
        <StatCard
          label="Выручка"
          value={formatPrice(stats.revenueCents, "BYN")}
          hint="без отменённых заказов"
        />
        <StatCard
          label="Низкий остаток"
          value={String(stats.lowStockCount)}
          hint="товаров с остатком ≤ 3"
          alert={stats.lowStockCount > 0}
        />
      </div>

      <section className="mt-8">
        <h2 className="text-base font-semibold">Товары по категориям</h2>
        <div className="mt-3 space-y-3 rounded-xl border border-neutral-200 bg-white p-5">
          {stats.byCategory.length === 0 && (
            <div className="text-sm text-neutral-500">Нет данных</div>
          )}
          {stats.byCategory.map((c) => (
            <div key={c.category}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium text-neutral-700">{c.category}</span>
                <span className="text-neutral-500">{c.count}</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-neutral-100">
                <div
                  className="h-full rounded-full bg-emerald-600"
                  style={{ width: `${(c.count / maxCategoryCount) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}