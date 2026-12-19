"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PRODUCTS } from "@/data/products";
import { formatINR, getDiscountPercent, getVariantPricing } from "@/lib/format";
import { useStore } from "@/context/StoreContext";

function ProductDetailContent() {
  const params = useParams<{ id: string }>();
  const product = PRODUCTS.find((p) => p.id === params.id);
  const { addToBag } = useStore();

  const [selectedVariant, setSelectedVariant] = useState(
    product?.variants[0]?.label ?? "Processor Only"
  );
  const [justAdded, setJustAdded] = useState(false);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Product not found</h1>
        <p className="mt-2 text-sm text-gray-500">
          The hardware part you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-amber-600"
        >
          Back to Catalogue
        </Link>
      </div>
    );
  }

  const activeVariant =
    product.variants.length > 0 ? selectedVariant : "Processor Only";
  const pricing = getVariantPricing(product, activeVariant);
  const discount = getDiscountPercent(pricing.price, pricing.mrp);

  const handleAdd = () => {
    addToBag(product.id, activeVariant);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-gray-900"
      >
        ← Back to Parts
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <img
            src={product.image}
            alt={`${product.brand} ${product.name}`}
            className="h-full w-full object-cover"
          />
          {discount > 0 && (
            <span className="absolute left-4 top-4 rounded-md bg-emerald-600 px-3 py-1 text-xs font-extrabold text-white">
              {discount}% OFF
            </span>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                {product.brand}
              </span>
              <span className="rounded-full border border-gray-200 bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                {product.category}
              </span>
            </div>

            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-gray-900">
                {formatINR(pricing.price)}
              </span>
              {pricing.mrp > pricing.price && (
                <span className="text-base text-gray-400 line-through">
                  {formatINR(pricing.mrp)}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs font-medium text-emerald-700">
              Inclusive of all taxes · Free delivery above ₹999
            </p>

            {product.variants.length > 0 && (
              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Select {product.variantLabel}
                </p>
                <div
                  className="mt-2.5 flex flex-wrap gap-2"
                  role="radiogroup"
                  aria-label={product.variantLabel}
                >
                  {product.variants.map((variant) => {
                    const active = variant.label === activeVariant;
                    return (
                      <button
                        key={variant.label}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setSelectedVariant(variant.label)}
                        className={`rounded-lg border px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${
                          active
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        {variant.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <ul className="mt-6 space-y-2 border-t border-gray-200 pt-4 text-xs text-gray-600">
              <li>• Genuine {product.brand} hardware with manufacturer warranty</li>
              <li>• Anti-static &amp; shock-proof packaging for safe transit</li>
              <li>• 7-day replacement guarantee on DOA units</li>
            </ul>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleAdd}
              className={`flex-1 cursor-pointer rounded-lg py-3.5 text-sm font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${
                justAdded
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-900 text-white hover:bg-slate-800"
              }`}
            >
              {justAdded ? "Added to Bag ✓" : "Add to Bag"}
            </button>
            <Link
              href="/bag"
              className="rounded-lg border border-gray-300 bg-white px-5 py-3.5 text-center text-sm font-bold text-gray-900 transition hover:bg-gray-50"
            >
              Go to Bag
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <div className="h-96 animate-pulse rounded-2xl bg-gray-200" />
        </div>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}
