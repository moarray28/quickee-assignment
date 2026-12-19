"use client";

import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { PRODUCTS } from "@/data/products";
import { formatINR, getVariantPricing } from "@/lib/format";
import { PriceBreakdown } from "@/components/PriceBreakdown";

export default function BagPage() {
  const {
    isHydrated,
    bag,
    totals,
    appliedCoupon,
    updateQuantity,
    removeFromBag,
    removeCoupon,
  } = useStore();

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="h-64 animate-pulse rounded-xl bg-gray-200" />
      </div>
    );
  }

  if (bag.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-10 shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"
              />
            </svg>
          </div>
          <h1 className="mt-5 text-2xl font-bold text-gray-900">Your bag is empty</h1>
          <p className="mt-2 text-sm text-gray-500">
            Looks like you haven&apos;t added any PC or laptop parts yet.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-amber-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-amber-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            Explore Parts
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">
            Your Bag
          </h1>
          
        </div>
        <Link
          href="/"
          className="text-sm font-semibold text-amber-600 hover:text-amber-700"
        >
          + Add more parts
        </Link>
      </div>

      {totals.amountForFreeDelivery > 0 ? (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
          Add <span className="font-bold">{formatINR(totals.amountForFreeDelivery)}</span> more for{" "}
          <span className="font-bold">FREE delivery</span> (otherwise ₹49).
        </div>
      ) : (
        <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          You&apos;ve unlocked <span className="font-bold">FREE delivery</span> on this order!
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {bag.map((item) => {
            const product = PRODUCTS.find((p) => p.id === item.productId);
            if (!product) return null;
            const pricing = getVariantPricing(product, item.variant);

            return (
              <div
                key={`${item.productId}-${item.variant}`}
                className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <Link href={`/product/${product.id}`} className="shrink-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-24 w-24 rounded-lg object-cover bg-gray-100"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    {product.brand}
                  </p>
                  <Link href={`/product/${product.id}`}>
                    <h2 className="truncate text-base font-bold text-gray-900 hover:text-amber-600">
                      {product.name}
                    </h2>
                  </Link>

                  <p className="mt-1 text-xs font-medium text-gray-500">
                    {product.variantLabel ? `${product.variantLabel}: ${item.variant}` : item.variant}
                  </p>

                  <div className="mt-3 flex items-center justify-between sm:justify-start sm:gap-6">
                    <div className="flex items-center rounded-lg border border-gray-200 bg-gray-50">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.variant, -1)}
                        aria-label={`Decrease quantity of ${product.name}`}
                        className="px-3 py-1.5 text-sm font-bold text-gray-700 hover:bg-gray-200 rounded-l-lg"
                      >
                        −
                      </button>
                      <span className="px-3 text-sm font-bold text-gray-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.variant, 1)}
                        aria-label={`Increase quantity of ${product.name}`}
                        className="px-3 py-1.5 text-sm font-bold text-gray-700 hover:bg-gray-200 rounded-r-lg"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromBag(item.productId, item.variant)}
                      className="text-xs font-semibold text-red-600 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div className="text-right sm:self-start">
                  <p className="text-base font-bold text-gray-900">
                    {formatINR(pricing.price * item.quantity)}
                  </p>
                  {pricing.mrp > pricing.price && (
                    <p className="text-xs text-gray-400 line-through">
                      {formatINR(pricing.mrp * item.quantity)}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500">
                Coupons
              </h2>
              <Link
                href="/coupons"
                className="text-sm font-semibold text-amber-600 hover:text-amber-700"
              >
                {appliedCoupon ? "Change" : "View Coupons →"}
              </Link>
            </div>

            {appliedCoupon ? (
              <div className="mt-3 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5">
                <div>
                  <p className="text-sm font-bold text-emerald-900">
                    {appliedCoupon.code} applied
                  </p>
                  <p className="text-xs text-emerald-700">
                    You save {formatINR(totals.couponDiscount)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-xs font-bold text-red-600 hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            ) : (
              <p className="mt-2 text-xs text-gray-500">
                Save more on your build with flat &amp; percentage offers.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-500">
              Price Breakdown
            </h2>
            <PriceBreakdown />
            <Link
              href="/checkout"
              className="mt-5 block w-full rounded-lg bg-slate-900 py-3 text-center text-sm font-bold text-white transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
            >
              Proceed to Checkout
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
