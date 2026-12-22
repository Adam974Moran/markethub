import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) {
    return (
      <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-500">
        Нет в наличии
      </span>
    );
  }
  if (stock <= 3) {
    return (
      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
        Осталось {stock}
      </span>
    );
  }
  return (
    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
      В наличии
    </span>
  );
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/product/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition hover:border-neutral-300 hover:shadow-md"
    >
      <div className="flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <span aria-hidden className="text-4xl opacity-40">
            📦
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="text-xs text-neutral-500">{product.brand}</div>
        <div className="line-clamp-2 text-sm font-medium text-neutral-900 group-hover:underline">
          {product.name}
        </div>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-base font-semibold text-neutral-900">
            {formatPrice(product.priceCents, product.currency)}
          </span>
          <StockBadge stock={product.stock} />
        </div>
      </div>
    </Link>
  );
}