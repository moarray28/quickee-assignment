import { NextRequest, NextResponse } from "next/server";
import { PRODUCTS } from "@/data/products";
import { getDiscountPercent } from "@/lib/format";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const sort = searchParams.get("sort");

  let list =
    category && category !== "All"
      ? PRODUCTS.filter((p) => p.category === category)
      : [...PRODUCTS];

  if (sort === "price-asc") {
    list.sort((a, b) => a.price - b.price);
  } else if (sort === "price-desc") {
    list.sort((a, b) => b.price - a.price);
  } else if (sort === "discount-desc") {
    list.sort(
      (a, b) =>
        getDiscountPercent(b.price, b.mrp) - getDiscountPercent(a.price, a.mrp)
    );
  }

  return NextResponse.json({ products: list, total: list.length });
}
