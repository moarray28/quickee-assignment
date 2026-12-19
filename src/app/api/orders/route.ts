import { NextRequest, NextResponse } from "next/server";
import { PRODUCTS } from "@/data/products";
import { COUPONS } from "@/data/coupons";
import { BagItem, Address, OrderRecord } from "@/types/store";
import { getVariantPricing } from "@/lib/format";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const bag: BagItem[] = Array.isArray(body?.bag) ? body.bag : [];
    const couponCode: string | null = body?.couponCode ?? null;
    const paymentMethod: string = String(body?.paymentMethod ?? "");
    const address: Address | undefined = body?.address;

    if (bag.length === 0 || !address || !paymentMethod) {
      return NextResponse.json(
        { error: "Missing bag items, delivery address, or payment method." },
        { status: 400 }
      );
    }

    let subtotal = 0;
    const items: OrderRecord["items"] = [];

    for (const item of bag) {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (!product || item.quantity <= 0) continue;
      const pricing = getVariantPricing(product, item.variant);
      subtotal += pricing.price * item.quantity;
      items.push({
        name: product.name,
        brand: product.brand,
        variant: item.variant,
        quantity: item.quantity,
        price: pricing.price,
      });
    }

    let couponDiscount = 0;
    if (couponCode) {
      const coupon = COUPONS.find((c) => c.code === couponCode.toUpperCase());
      if (coupon && subtotal >= coupon.minOrder) {
        couponDiscount =
          coupon.type === "flat"
            ? Math.min(coupon.value, subtotal)
            : Math.min(
                Math.round((subtotal * coupon.value) / 100),
                coupon.maxDiscount ?? Infinity
              );
      }
    }

    const deliveryFee = subtotal >= 999 ? 0 : 49;
    const amountPaid = Math.max(0, subtotal - couponDiscount) + deliveryFee;

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 3);

    const order: OrderRecord = {
      orderId: `SF-${Math.floor(100000 + Math.random() * 900000)}`,
      amountPaid,
      paymentMethod,
      timestamp: new Date().toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
      estimatedDelivery: deliveryDate.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
      items,
      address,
    };

    return NextResponse.json({ ok: true, order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid order payload." }, { status: 400 });
  }
}
