"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PRODUCTS } from "@/data/products";
import { Category } from "@/types/store";
import { getDiscountPercent } from "@/lib/format";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";

const CATEGORIES: Exclude<Category, "All">[] = [
  "GPUs",
  "CPUs",
  "Keyboards",
  "Storage & RAM",
  "Peripherals",
];

type SortOption = "featured" | "price-asc" | "price-desc" | "discount-desc";

const SORT_LABELS: Record<SortOption, string> = {
  featured: "Featured",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  "discount-desc": "Highest Discount",
};

export default function ProductListingPage() {
  const { isHydrated } = useStore();
  const [selectedCategories, setSelectedCategories] = useState<
    Exclude<Category, "All">[]
  >([]);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [openMenu, setOpenMenu] = useState<"filter" | "sort" | null>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenu) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [openMenu]);

  const toggleCategory = (cat: Exclude<Category, "All">) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const filteredProducts = useMemo(() => {
    const list =
      selectedCategories.length === 0
        ? [...PRODUCTS]
        : PRODUCTS.filter((p) => selectedCategories.includes(p.category));

    if (sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === "discount-desc") {
      list.sort(
        (a, b) =>
          getDiscountPercent(b.price, b.mrp) -
          getDiscountPercent(a.price, a.mrp)
      );
    }
    return list;
  }, [selectedCategories, sortBy]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <section className="mb-5 rounded-xl border border-gray-200 bg-white p-5">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
          PC &amp; Laptop Hardware
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          Build Your Next Rig
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Free delivery on orders above ₹999. All prices in INR.
        </p>
      </section>

      <div
        ref={menuContainerRef}
        className="sticky top-16 z-30 -mx-4 mb-6 border-b border-slate-200 bg-[#E8EEF5]/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:bg-white/95 sm:px-4"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((m) => (m === "filter" ? null : "filter"))
              }
              aria-expanded={openMenu === "filter"}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
                selectedCategories.length > 0 || openMenu === "filter"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
              }`}
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z"
                />
              </svg>
              <span>Filter</span>
              {selectedCategories.length > 0 && (
                <span className="rounded-full bg-white px-1.5 py-0.2 text-xs font-bold text-slate-900">
                  {selectedCategories.length}
                </span>
              )}
            </button>

            {openMenu === "filter" && (
              <div className="absolute left-0 top-12 z-40 w-60 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Categories
                  </span>
                  {selectedCategories.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategories([])}
                      className="cursor-pointer text-xs font-semibold text-slate-600 hover:text-slate-900"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="space-y-1.5">
                  {CATEGORIES.map((cat) => (
                    <label
                      key={cat}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat)}
                        onChange={() => toggleCategory(cat)}
                        className="h-4 w-4 rounded border-slate-300 accent-slate-900"
                      />
                      <span>{cat}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "sort" ? null : "sort"))}
              aria-expanded={openMenu === "sort"}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
                sortBy !== "featured" || openMenu === "sort"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
              }`}
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 7.5 7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5"
                />
              </svg>
              <span>Sort: {SORT_LABELS[sortBy]}</span>
            </button>

            {openMenu === "sort" && (
              <div className="absolute right-0 top-12 z-40 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                {(Object.keys(SORT_LABELS) as SortOption[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setSortBy(opt);
                      setOpenMenu(null);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                      sortBy === opt
                        ? "bg-slate-900 text-white"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>{SORT_LABELS[opt]}</span>
                    {sortBy === opt && <span>✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {!isHydrated ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-96 animate-pulse rounded-xl border border-gray-200 bg-white p-4"
            >
              <div className="aspect-[4/3] w-full rounded-lg bg-gray-200" />
              <div className="mt-4 h-3 w-1/3 rounded bg-gray-200" />
              <div className="mt-2 h-5 w-3/4 rounded bg-gray-200" />
              <div className="mt-4 h-6 w-1/2 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-gray-900">
            No parts found in this category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategories([]);
              setSortBy("featured");
            }}
            className="mt-4 cursor-pointer rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
