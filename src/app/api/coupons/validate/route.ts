import { NextRequest, NextResponse } from "next/server";
import { COUPONS } from "@/data/coupons";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const code = String(body?.code ?? "").trim().toUpperCase();
    const subtotal = Number(body?.subtotal ?? 0);

    if (!code) {
      return NextResponse.json(
        { ok: false, error: "Please enter a coupon code." },
        { status: 400 }
      );
    }

    const coupon = COUPONS.find((c) => c.code === code);
    if (!coupon) {
      return NextResponse.json(
        { ok: false, error: `Coupon "${code}" is not valid.` },
        { status: 404 }
      );
    }

    if (subtotal < coupon.minOrder) {
      const diff = coupon.minOrder - subtotal;
      return NextResponse.json(
        {
          ok: false,
          error: `Add ₹${diff.toLocaleString("en-IN")} more to unlock ${coupon.code}.`,
        },
        { status: 400 }
      );
    }

    const discount =
      coupon.type === "flat"
        ? Math.min(coupon.value, subtotal)
        : Math.min(
            Math.round((subtotal * coupon.value) / 100),
            coupon.maxDiscount ?? Infinity
          );

    return NextResponse.json({ ok: true, coupon, discount });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
