"use client";

import { useCallback, useEffect, useState } from "react";
import { getSyncRuns, runSync } from "@/lib/api";
import type { SyncRun, SyncStatus } from "@/lib/types";

const POLL_INTERVAL_MS = 2000;

const STATUS_CLASS: Record<SyncStatus, string> = {
  RUNNING: "bg-amber-100 text-amber-700",
  OK: "bg-emerald-100 text-emerald-700",
  FAILED: "bg-red-100 text-red-700",
};

const STATUS_LABEL: Record<SyncStatus, string> = {
  RUNNING: "Выполняется",
  OK: "Успех",
  FAILED: "Ошибка",
};

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function AdminSyncPage() {
  const [runs, setRuns] = useState<SyncRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [polling, setPolling] = useState(false);

  const loadRuns = useCallback(async () => {
    const list = await getSyncRuns();
    setRuns(list);
    return list;
  }, []);

  // Initial history load.
  useEffect(() => {
    let cancelled = false;
    loadRuns()
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Не удалось загрузить историю синхронизаций");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [loadRuns]);

  // Poll every 2s while any run is RUNNING, until terminal status.
  useEffect(() => {
    if (!polling) return;
    const t = setInterval(() => {
      loadRuns()
        .then((list) => {
          if (!list.some((r) => r.status === "RUNNING")) setPolling(false);
        })
        .catch(() => {
          // transient poll error — keep polling
        });
    }, POLL_INTERVAL_MS);
    return () => clearInterval(t);
  }, [polling, loadRuns]);

  const start = async () => {
    setStarting(true);
    setError(null);
    try {
      const run = await runSync("WB");
      setRuns((prev) => [run, ...prev.filter((r) => r.id !== run.id)]);
      if (run.status === "RUNNING") {
        setPolling(true);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Не удалось запустить синхронизацию");
    } finally {
      setStarting(false);
    }
  };

  const busy = starting || polling;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Синхронизация WB</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Импорт и обновление товаров из Wildberries
          </p>
        </div>
        <button
          type="button"
          onClick={() => void start()}
          disabled={busy}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-neutral-300"
        >
          {busy ? "Синхронизация…" : "Запустить синхронизацию WB"}
        </button>
      </div>

      {polling && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Синхронизация выполняется — обновляем статус каждые 2 секунды…
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <h2 className="text-base font-semibold">История запусков</h2>

      {loading ? (
        <div className="py-10 text-center text-neutral-500">Загрузка истории…</div>
      ) : runs.length === 0 ? (
        <div className="mt-4 rounded-lg border border-neutral-200 bg-white px-4 py-10 text-center text-neutral-500">
          Запусков ещё не было
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-xl border border-neutral-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-left text-xs uppercase tracking-wide text-neutral-500">
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Источник</th>
                <th className="px-4 py-3">Статус</th>
                <th className="px-4 py-3">Начало</th>
                <th className="px-4 py-3">Завершение</th>
                <th className="px-4 py-3">Обновлено</th>
                <th className="px-4 py-3">Сообщение</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id} className="border-b border-neutral-100 last:border-0">
                  <td className="px-4 py-3 text-neutral-500">{r.id}</td>
                  <td className="px-4 py-3">{r.source}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_CLASS[r.status]}`}
                    >
                      {STATUS_LABEL[r.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-neutral-500">{formatDateTime(r.startedAt)}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-neutral-500">{formatDateTime(r.finishedAt)}</td>
                  <td className="px-4 py-3">{r.upsertedCount}</td>
                  <td className="px-4 py-3 text-neutral-500">{r.message ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}