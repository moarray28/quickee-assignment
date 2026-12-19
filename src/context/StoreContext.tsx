"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Address, BagItem, Coupon, OrderRecord } from "@/types/store";
import { PRODUCTS } from "@/data/products";
import { COUPONS } from "@/data/coupons";
import { DEFAULT_ADDRESSES } from "@/data/addresses";
import { getVariantPricing } from "@/lib/format";

const STORAGE_KEY = "siliconforge_store_v1";

interface PriceBreakdown {
  totalMrp: number;
  productDiscount: number;
  subtotal: number;
  couponDiscount: number;
  deliveryFee: number;
  amountPayable: number;
  freeDeliveryThreshold: number;
  amountForFreeDelivery: number;
}

interface StoreContextValue {
  isHydrated: boolean;
  bag: BagItem[];
  totalItems: number;
  appliedCoupon: Coupon | null;
  addresses: Address[];
  selectedAddress: Address;
  lastOrder: OrderRecord | null;
  totals: PriceBreakdown;
  addToBag: (productId: string, variant: string) => void;
  updateQuantity: (productId: string, variant: string, delta: number) => void;
  changeVariant: (productId: string, oldVariant: string, newVariant: string) => void;
  removeFromBag: (productId: string, variant: string) => void;
  applyCoupon: (code: string) => { ok: boolean; error?: string };
  removeCoupon: () => void;
  addAddress: (addr: Omit<Address, "id">) => void;
  selectAddress: (id: string) => void;
  placeOrder: (paymentMethod: string) => OrderRecord;
  clearBag: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function calculateCouponDiscount(coupon: Coupon, subtotal: number): number {
  if (subtotal < coupon.minOrder) return 0;
  if (coupon.type === "flat") {
    return Math.min(coupon.value, subtotal);
  }
  const raw = Math.round((subtotal * coupon.value) / 100);
  return coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);
  const [addresses, setAddresses] = useState<Address[]>(DEFAULT_ADDRESSES);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(DEFAULT_ADDRESSES[0].id);
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.bag)) setBag(parsed.bag);
        if (typeof parsed.appliedCouponCode === "string" || parsed.appliedCouponCode === null) {
          setAppliedCouponCode(parsed.appliedCouponCode);
        }
        if (Array.isArray(parsed.addresses) && parsed.addresses.length > 0) {
          setAddresses(parsed.addresses);
        }
        if (typeof parsed.selectedAddressId === "string") {
          setSelectedAddressId(parsed.selectedAddressId);
        }
        if (parsed.lastOrder) setLastOrder(parsed.lastOrder);
      }
    } catch {
      // Ignore corrupt localStorage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        bag,
        appliedCouponCode,
        addresses,
        selectedAddressId,
        lastOrder,
      })
    );
  }, [isHydrated, bag, appliedCouponCode, addresses, selectedAddressId, lastOrder]);

  const appliedCoupon = useMemo(() => {
    if (!appliedCouponCode) return null;
    return COUPONS.find((c) => c.code === appliedCouponCode) ?? null;
  }, [appliedCouponCode]);

  const totals = useMemo<PriceBreakdown>(() => {
    let totalMrp = 0;
    let subtotal = 0;

    for (const item of bag) {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (!product) continue;
      const pricing = getVariantPricing(product, item.variant);
      totalMrp += pricing.mrp * item.quantity;
      subtotal += pricing.price * item.quantity;
    }

    const productDiscount = Math.max(0, totalMrp - subtotal);
    const couponDiscount =
      appliedCoupon && subtotal >= appliedCoupon.minOrder
        ? calculateCouponDiscount(appliedCoupon, subtotal)
        : 0;

    const afterCoupon = Math.max(0, subtotal - couponDiscount);
    const freeDeliveryThreshold = 999;
    const deliveryFee = subtotal === 0 || subtotal >= freeDeliveryThreshold ? 0 : 49;
    const amountForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);
    const amountPayable = afterCoupon + deliveryFee;

    return {
      totalMrp,
      productDiscount,
      subtotal,
      couponDiscount,
      deliveryFee,
      amountPayable,
      freeDeliveryThreshold,
      amountForFreeDelivery,
    };
  }, [bag, appliedCoupon]);

  // Auto-remove coupon if bag subtotal drops below its minOrder
  useEffect(() => {
    if (isHydrated && appliedCoupon && totals.subtotal < appliedCoupon.minOrder) {
      setAppliedCouponCode(null);
    }
  }, [isHydrated, appliedCoupon, totals.subtotal]);

  const totalItems = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag]
  );

  const selectedAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) ?? addresses[0],
    [addresses, selectedAddressId]
  );

  const addToBag = (productId: string, variant: string) => {
    setBag((prev) => {
      const existing = prev.find(
        (i) => i.productId === productId && i.variant === variant
      );
      if (existing) {
        return prev.map((i) =>
          i.productId === productId && i.variant === variant
            ? { ...i, quantity: Math.min(10, i.quantity + 1) }
            : i
        );
      }
      return [...prev, { productId, variant, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, variant: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((i) =>
          i.productId === productId && i.variant === variant
            ? { ...i, quantity: i.quantity + delta }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const changeVariant = (
    productId: string,
    oldVariant: string,
    newVariant: string
  ) => {
    if (oldVariant === newVariant) return;
    setBag((prev) => {
      const target = prev.find(
        (i) => i.productId === productId && i.variant === oldVariant
      );
      if (!target) return prev;
      const duplicate = prev.find(
        (i) => i.productId === productId && i.variant === newVariant
      );
      if (duplicate) {
        return prev
          .filter((i) => !(i.productId === productId && i.variant === oldVariant))
          .map((i) =>
            i.productId === productId && i.variant === newVariant
              ? { ...i, quantity: Math.min(10, i.quantity + target.quantity) }
              : i
          );
      }
      return prev.map((i) =>
        i.productId === productId && i.variant === oldVariant
          ? { ...i, variant: newVariant }
          : i
      );
    });
  };

  const removeFromBag = (productId: string, variant: string) => {
    setBag((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variant === variant))
    );
  };

  const applyCoupon = (code: string): { ok: boolean; error?: string } => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      return { ok: false, error: "Please enter a coupon code." };
    }
    const found = COUPONS.find((c) => c.code === normalized);
    if (!found) {
      return { ok: false, error: `Coupon "${normalized}" is not valid.` };
    }
    if (totals.subtotal < found.minOrder) {
      const diff = found.minOrder - totals.subtotal;
      return {
        ok: false,
        error: `Add ₹${diff.toLocaleString("en-IN")} more to unlock ${found.code}.`,
      };
    }
    setAppliedCouponCode(found.code);
    return { ok: true };
  };

  const removeCoupon = () => setAppliedCouponCode(null);

  const addAddress = (addr: Omit<Address, "id">) => {
    const newAddr: Address = { ...addr, id: `addr-${Date.now()}` };
    setAddresses((prev) => [newAddr, ...prev]);
    setSelectedAddressId(newAddr.id);
  };

  const selectAddress = (id: string) => setSelectedAddressId(id);

  const placeOrder = (paymentMethod: string): OrderRecord => {
    const items = bag
      .map((item) => {
        const p = PRODUCTS.find((prod) => prod.id === item.productId);
        if (!p) return null;
        const pricing = getVariantPricing(p, item.variant);
        return {
          name: p.name,
          brand: p.brand,
          variant: item.variant,
          quantity: item.quantity,
          price: pricing.price,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 3);

    const record: OrderRecord = {
      orderId: `SF-${Math.floor(100000 + Math.random() * 900000)}`,
      amountPaid: totals.amountPayable,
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
      address: selectedAddress,
    };

    setLastOrder(record);
    return record;
  };

  const clearBag = () => {
    setBag([]);
    setAppliedCouponCode(null);
  };

  return (
    <StoreContext.Provider
      value={{
        isHydrated,
        bag,
        totalItems,
        appliedCoupon,
        addresses,
        selectedAddress,
        lastOrder,
        totals,
        addToBag,
        updateQuantity,
        changeVariant,
        removeFromBag,
        applyCoupon,
        removeCoupon,
        addAddress,
        selectAddress,
        placeOrder,
        clearBag,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
