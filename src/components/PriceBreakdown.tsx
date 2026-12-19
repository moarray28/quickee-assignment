"use client";

import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";

export function PriceBreakdown() {
  const { totals, appliedCoupon } = useStore();

  return (
    <div className="space-y-3 text-sm">
      <div className="flex justify-between text-gray-600">
        <span>Total MRP</span>
        <span className="font-medium text-gray-900">{formatINR(totals.totalMrp)}</span>
      </div>

      <div className="flex justify-between text-gray-600">
        <span>Product Discount</span>
        <span className="font-medium text-emerald-700">
          -{formatINR(totals.productDiscount)}
        </span>
      </div>

      {appliedCoupon && totals.couponDiscount > 0 && (
        <div className="flex justify-between text-gray-600">
          <span>Coupon ({appliedCoupon.code})</span>
          <span className="font-medium text-emerald-700">
            -{formatINR(totals.couponDiscount)}
          </span>
        </div>
      )}

      <div className="flex justify-between text-gray-600">
        <span>Delivery Fee</span>
        {totals.deliveryFee === 0 ? (
          <span className="font-semibold text-emerald-700">FREE</span>
        ) : (
          <span className="font-medium text-gray-900">{formatINR(totals.deliveryFee)}</span>
        )}
      </div>

      <div className="border-t border-gray-200 pt-3 flex justify-between text-base font-bold text-gray-900">
        <span>Amount Payable</span>
        <span>{formatINR(totals.amountPayable)}</span>
      </div>
    </div>
  );
}
