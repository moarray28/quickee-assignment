# SiliconForge — PC & Laptop Hardware Store

A 5-screen e-commerce checkout flow built for the **Quickeee Software Development Intern Engineering Assignment**.

## Stack Choice
- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS
- **State & Persistence:** React Context + `localStorage` (no backend; product catalog, coupons, and payments are mocked locally)

Why no database? The assignment specifies *"No backend. Mock it."* Keeping state in React Context + `localStorage` ensures the bag, applied coupon, and totals stay in sync across all 5 screens and survive page refreshes.

## The 5-Screen Flow
1. **Product Listing (`/`)** — 12+ PC & laptop components (GPUs, CPUs, Mechanical Keyboards, RAM, SSDs, etc.) with Indian currency formatting (`₹`), sorting (price low-to-high, high-to-low, discount), category filtering, and variant selection.
2. **Bag (`/bag`)** — Item list with quantity steppers, inline variant switching, removal, price breakdown (Total MRP, Discount, Coupon Discount, Delivery Fee), free delivery threshold (`₹999`), and empty state.
3. **Coupons (`/coupons`)** — 5+ coupons (flat & percentage) split into Available and Unavailable (with unlock reason), plus manual code entry with validation.
4. **Checkout & Payment (`/checkout`)** — Saved/new delivery address, sticky/side-panel order summary, and mocked payment methods (UPI, Card with Visa/Mastercard/RuPay detection, Net Banking, and COD for orders under `₹5,000`) with validation and double-tap protection.
5. **Payment Success (`/success`)** — Order confirmation with animation, Order ID, amount paid, payment method, timestamp, items summary, estimated delivery date, and "Continue shopping" reset.

## Setup Steps

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

```bash
# Build for production
npm run build
npm start
```
