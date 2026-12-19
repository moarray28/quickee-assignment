"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { COUPONS } from "@/data/coupons";
import { useStore, calculateCouponDiscount } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";

export default function CouponsPage() {
  const router = useRouter();
  const { totals, appliedCoupon, applyCoupon } = useStore();
  const [manualCode, setManualCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const available = COUPONS.filter((c) => totals.subtotal >= c.minOrder);
  const unavailable = COUPONS.filter((c) => totals.subtotal < c.minOrder);

  const handleApply = (code: string) => {
    const res = applyCoupon(code);
    if (!res.ok) {
      setError(res.error ?? "Could not apply coupon.");
      return;
    }
    setError(null);
    router.push("/bag");
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleApply(manualCode);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">
            Apply Coupon
          </h1>
          <p className="text-sm text-gray-500">
            Bag subtotal: <span className="font-bold text-gray-900">{formatINR(totals.subtotal)}</span>
          </p>
        </div>
        <Link
          href="/bag"
          className="text-sm font-semibold text-gray-600 hover:text-gray-900"
        >
          ← Back to Bag
        </Link>
      </div>

      <form
        onSubmit={handleManualSubmit}
        className="mb-8 rounded-xl border border-gray-200 bg-white p-4"
      >
        <label htmlFor="coupon-input" className="block text-xs font-bold uppercase tracking-wider text-gray-500">
          Enter Coupon Code
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="coupon-input"
            type="text"
            value={manualCode}
            onChange={(e) => {
              setManualCode(e.target.value.toUpperCase());
              if (error) setError(null);
            }}
            placeholder="e.g. RIG200 or SILICON15"
            className="flex-1 rounded-lg border border-gray-300 bg-gray-50 px-3.5 py-2.5 text-sm font-semibold uppercase text-gray-900 placeholder:normal-case placeholder:font-normal placeholder:text-gray-400 focus:border-amber-500 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
          >
            Apply
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-xs font-semibold text-red-600">
            {error}
          </p>
        )}
      </form>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-emerald-700">
          Available ({available.length})
        </h2>
        {available.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-500">
            No coupons unlocked yet. Add more parts to your bag to unlock offers.
          </div>
        ) : (
          <div className="space-y-3">
            {available.map((coupon) => {
              const isApplied = appliedCoupon?.code === coupon.code;
              const savings = calculateCouponDiscount(coupon, totals.subtotal);
              return (
                <div
                  key={coupon.code}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md border border-dashed border-amber-400 bg-amber-50 px-2.5 py-1 font-mono text-xs font-bold text-amber-800">
                        {coupon.code}
                      </span>
                      <span className="text-xs font-semibold text-emerald-700">
                        Save {formatINR(savings)}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-gray-900">
                      {coupon.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-600">
                      {coupon.description}
                    </p>
                    <p className="mt-1.5 text-[11px] text-gray-400">
                      Min. order {formatINR(coupon.minOrder)} · Expires {coupon.expiry}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleApply(coupon.code)}
                    disabled={isApplied}
                    className={`shrink-0 rounded-lg px-4 py-2 text-sm font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                      isApplied
                        ? "bg-emerald-100 text-emerald-800 cursor-default"
                        : "bg-amber-500 text-white hover:bg-amber-600"
                    }`}
                  >
                    {isApplied ? "Applied ✓" : "Apply"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {unavailable.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-500">
            Unavailable ({unavailable.length})
          </h2>
          <div className="space-y-3">
            {unavailable.map((coupon) => {
              const needed = coupon.minOrder - totals.subtotal;
              return (
                <div
                  key={coupon.code}
                  className="rounded-xl border border-gray-200 bg-gray-100/80 p-4 opacity-80"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md border border-dashed border-gray-300 bg-white px-2.5 py-1 font-mono text-xs font-bold text-gray-600">
                      {coupon.code}
                    </span>
                    <span className="text-xs font-semibold text-amber-700">
                      Add {formatINR(needed)} more to unlock
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-gray-800">
                    {coupon.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {coupon.description}
                  </p>
                  <p className="mt-1.5 text-[11px] text-gray-400">
                    Min. order {formatINR(coupon.minOrder)} · Expires {coupon.expiry}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
