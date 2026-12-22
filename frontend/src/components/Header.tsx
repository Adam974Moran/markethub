"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";

const LINK_CLASS =
  "px-3 py-2 rounded-md text-sm font-medium text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900";

export function Header() {
  const { count, ready } = useCart();

  return (
    <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-neutral-900">
          <span aria-hidden>🛒</span> MarketHub
        </Link>
        <nav className="flex items-center gap-1">
          <Link href="/" className={LINK_CLASS}>
            Каталог
          </Link>
          <Link href="/cart" className={`${LINK_CLASS} flex items-center gap-2`}>
            Корзина
            {ready && count > 0 && (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 py-0.5 text-xs font-semibold text-white">
                {count}
              </span>
            )}
          </Link>
          <Link href="/admin" className={LINK_CLASS}>
            Админ
          </Link>
        </nav>
      </div>
    </header>
  );
}