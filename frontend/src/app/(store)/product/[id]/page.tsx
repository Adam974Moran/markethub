"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getProduct } from "@/lib/api";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/lib/cart";

export default function ProductPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);

  const { add } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!Number.isInteger(id) || id <= 0) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    getProduct(id)
      .then((p) => {
        if (cancelled) return;
        if (p) setProduct(p);
        else setNotFound(true);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setNotFound(true);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return <div className="py-20 text-center text-neutral-500">Загрузка…</div>;
  }

  if (notFound || !product) {
    return (
      <div className="py-20 text-center">
        <div className="text-lg font-medium">Товар не найден</div>
        <Link href="/" className="mt-2 inline-block text-sm text-emerald-700 hover:underline">
          ← Вернуться в каталог
        </Link>
      </div>
    );
  }

  const maxQty = Math.max(1, product.stock);
  const clampedQty = Math.min(Math.max(1, qty), maxQty);

  const handleAdd = () => {
    add(product, clampedQty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div>
      <Link href="/" className="text-sm text-neutral-500 hover:underline">
        ← Каталог
      </Link>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div className="flex aspect-square items-center justify-center rounded-xl border border-neutral-200 bg-gradient-to-br from-neutral-100 to-neutral-200">
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full rounded-xl object-cover"
            />
          ) : (
            <span aria-hidden className="text-7xl opacity-40">
              📦
            </span>
          )}
        </div>

        <div>
          <div className="text-sm text-neutral-500">
            {product.brand} · артикул {product.sku}
          </div>
          <h1 className="mt-1 text-2xl font-bold">{product.name}</h1>
          <div className="mt-3 text-3xl font-semibold">
            {formatPrice(product.priceCents, product.currency)}
          </div>
          <div className="mt-2 text-sm text-neutral-600">
            Категория: {product.category} ·{" "}
            {product.stock === 0
              ? "нет в наличии"
              : product.stock <= 3
                ? `осталось ${product.stock} шт.`
                : `в наличии: ${product.stock} шт.`}
          </div>

          {product.stock > 0 && (
            <div className="mt-6 flex items-center gap-3">
              <label htmlFor="qty" className="text-sm font-medium">
                Количество:
              </label>
              <div className="flex items-center rounded-lg border border-neutral-300 bg-white">
                <button
                  type="button"
                  className="px-3 py-1.5 text-lg leading-none text-neutral-600 hover:bg-neutral-100"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Уменьшить"
                >
                  −
                </button>
                <input
                  id="qty"
                  type="number"
                  min={1}
                  max={maxQty}
                  value={clampedQty}
                  onChange={(e) => setQty(Number(e.target.value) || 1)}
                  className="w-14 border-x border-neutral-300 px-2 py-1.5 text-center text-sm outline-none"
                />
                <button
                  type="button"
                  className="px-3 py-1.5 text-lg leading-none text-neutral-600 hover:bg-neutral-100"
                  onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                  aria-label="Увеличить"
                >
                  +
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={product.stock === 0}
            onClick={handleAdd}
            className="mt-6 rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-neutral-300"
          >
            {added ? "Добавлено ✓" : "В корзину"}
          </button>
        </div>
      </div>
    </div>
  );
}