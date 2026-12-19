"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";

export default function SuccessPage() {
  const router = useRouter();
  const { isHydrated, lastOrder, clearBag } = useStore();

  const handleContinueShopping = () => {
    clearBag();
    router.push("/");
  };

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="h-80 animate-pulse rounded-3xl bg-zinc-200" />
      </div>
    );
  }

  if (!lastOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-zinc-900">No recent order found</h1>
        <Link
          href="/"
          className="mt-4 inline-block rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Store
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 animate-bounce">
            <svg
              className="h-8 w-8"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            </svg>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
            Order Placed!
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Your hardware is confirmed and being prepped for dispatch.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-sm">
          <div>
            <p className="text-xs text-zinc-500">Order ID</p>
            <p className="font-mono font-bold text-zinc-900">{lastOrder.orderId}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Amount Paid</p>
            <p className="font-bold text-zinc-900">{formatINR(lastOrder.amountPaid)}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Payment Method</p>
            <p className="font-medium text-zinc-900">{lastOrder.paymentMethod}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Date &amp; Time</p>
            <p className="font-medium text-zinc-900">{lastOrder.timestamp}</p>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          Estimated Delivery: <span className="font-bold">{lastOrder.estimatedDelivery}</span>
        </div>

        <div className="mt-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
            Items Summary ({lastOrder.items.length})
          </h2>
          <ul className="mt-3 divide-y divide-zinc-100">
            {lastOrder.items.map((item, idx) => (
              <li key={idx} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <p className="font-semibold text-zinc-900">
                    {item.brand} {item.name}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {item.variant} × {item.quantity}
                  </p>
                </div>
                <span className="font-bold text-zinc-900">
                  {formatINR(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={handleContinueShopping}
          className="mt-7 w-full rounded-xl bg-zinc-950 py-3.5 text-sm font-bold text-white transition hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}
