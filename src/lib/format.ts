import { Product } from "@/types/store";

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function getDiscountPercent(price: number, mrp: number): number {
  if (mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function getVariantPricing(
  product: Product,
  variantLabel: string
): { price: number; mrp: number } {
  const match = product.variants.find((v) => v.label === variantLabel);
  if (match) return { price: match.price, mrp: match.mrp };
  return { price: product.price, mrp: product.mrp };
}
