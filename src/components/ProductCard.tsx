"use client";

import { useState } from "react";
import Link from "next/link";
import { Product } from "@/types/store";
import { formatINR, getDiscountPercent } from "@/lib/format";
import { useStore } from "@/context/StoreContext";

export function ProductCard({ product }: { product: Product }) {
  const { addToBag } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const discount = getDiscountPercent(product.price, product.mrp);
  const defaultVariant = product.variants[0]?.label ?? "Processor Only";

  const handleAdd = () => {
    addToBag(product.id, defaultVariant);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:shadow-md">
      <Link
        href={`/product/${product.id}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100 block"
      >
        <img
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-md bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white shadow-sm">
            {discount}% OFF
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          {product.brand}
        </p>
        <Link href={`/product/${product.id}`} className="mt-1 block">
          <h2 className="line-clamp-2 text-sm font-medium text-gray-900 transition hover:text-amber-600 sm:text-base">
            {product.name}
          </h2>
        </Link>

        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="text-lg font-bold text-gray-900">
            {formatINR(product.price)}
          </span>
          {product.mrp > product.price && (
            <span className="text-xs text-gray-400 line-through">
              {formatINR(product.mrp)}
            </span>
          )}
        </div>

        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={handleAdd}
            className={`w-full cursor-pointer rounded-lg py-2.5 text-sm font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${
              justAdded
                ? "bg-emerald-600 text-white"
                : "bg-slate-900 text-white hover:bg-slate-800 active:scale-[0.99]"
            }`}
          >
            {justAdded ? "Added to Bag ✓" : "Add to Bag"}
          </button>
        </div>
      </div>
    </article>
  );
}
