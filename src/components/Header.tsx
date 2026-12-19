"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/context/StoreContext";

function HeaderNav({
  totalItems,
  isHydrated,
}: {
  totalItems: number;
  isHydrated: boolean;
}) {
  const pathname = usePathname();
  const isCheckout = pathname === "/checkout";

  return (
    <nav aria-label="Primary" className="flex items-center gap-3">
      {pathname !== "/" && (
        <Link
          href="/"
          className="hidden sm:inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          Browse Parts
        </Link>
      )}
      {!isCheckout && (
        <Link
          href="/bag"
          aria-label={`Shopping bag with ${isHydrated ? totalItems : 0} items`}
          className="relative inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2 text-sm font-semibold text-gray-900 transition hover:border-gray-300 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          <svg
            className="h-5 w-5 text-gray-700"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.8}
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"
            />
          </svg>
          <span>Bag</span>
          <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-slate-900 px-1.5 py-0.5 text-xs font-bold text-white">
            {isHydrated ? totalItems : 0}
          </span>
        </Link>
      )}
    </nav>
  );
}

export function Header() {
  const { totalItems, isHydrated } = useStore();

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-black text-white">
            SF
          </span>
          <span>SiliconForge</span>
        </Link>

        <Suspense fallback={null}>
          <HeaderNav totalItems={totalItems} isHydrated={isHydrated} />
        </Suspense>
      </div>
    </header>
  );
}
