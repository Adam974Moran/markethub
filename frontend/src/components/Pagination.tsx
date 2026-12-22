"use client";

interface PaginationProps {
  page: number; // 0-based
  size: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, size, total, onPageChange }: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / size));
  if (pageCount <= 1) return null;

  const btn =
    "rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 disabled:cursor-not-allowed disabled:opacity-40 hover:enabled:bg-neutral-50";

  return (
    <div className="flex items-center justify-center gap-4 py-6">
      <button type="button" className={btn} disabled={page <= 0} onClick={() => onPageChange(page - 1)}>
        ← Назад
      </button>
      <span className="text-sm text-neutral-600">
        Стр. {page + 1} из {pageCount} · всего {total}
      </span>
      <button
        type="button"
        className={btn}
        disabled={page >= pageCount - 1}
        onClick={() => onPageChange(page + 1)}
      >
        Вперёд →
      </button>
    </div>
  );
}