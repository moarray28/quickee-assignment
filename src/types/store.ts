export type Category =
  | "All"
  | "GPUs"
  | "CPUs"
  | "Keyboards"
  | "Storage & RAM"
  | "Peripherals";

export interface ProductVariant {
  label: string;
  price: number;
  mrp: number;
}

export interface Product {
  id: string;
  brand: string;
  name: string;
  category: Exclude<Category, "All">;
  price: number;
  mrp: number;
  image: string;
  variantLabel: string;
  variants: ProductVariant[];
}

export interface BagItem {
  productId: string;
  variant: string;
  quantity: number;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: "flat" | "percent";
  value: number;
  maxDiscount?: number;
  minOrder: number;
  expiry: string;
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  tag: string;
}

export type PaymentMethodType = "upi" | "card" | "netbanking" | "cod";

export interface OrderRecord {
  orderId: string;
  amountPaid: number;
  paymentMethod: string;
  timestamp: string;
  estimatedDelivery: string;
  items: Array<{
    name: string;
    brand: string;
    variant: string;
    quantity: number;
    price: number;
  }>;
  address: Address;
}
