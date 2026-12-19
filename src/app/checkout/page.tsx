"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { formatINR } from "@/lib/format";
import { PriceBreakdown } from "@/components/PriceBreakdown";
import { PaymentMethodType } from "@/types/store";

const POPULAR_BANKS = ["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank"];
const ALL_BANKS = [
  ...POPULAR_BANKS,
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Bank of Baroda",
  "Yes Bank",
  "IndusInd Bank",
  "IDFC First Bank",
];

function detectCardNetwork(digits: string): "Visa" | "Mastercard" | "RuPay" | null {
  if (!digits) return null;
  if (digits.startsWith("4")) return "Visa";
  if (/^(60|65|81|82|508)/.test(digits)) return "RuPay";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
  return null;
}

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

export default function CheckoutPage() {
  const router = useRouter();
  const {
    isHydrated,
    bag,
    totals,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    placeOrder,
    clearBag,
  } = useStore();

  // Address modal/form state
  const [showAddressPicker, setShowAddressPicker] = useState(false);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newLine1, setNewLine1] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newState, setNewState] = useState("");
  const [newPincode, setNewPincode] = useState("");

  // Payment state
  const [method, setMethod] = useState<PaymentMethodType>("upi");
  const [upiApp, setUpiApp] = useState<"Google Pay" | "PhonePe" | "Paytm">("Google Pay");
  const [upiId, setUpiId] = useState("");

  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");

  const [selectedBank, setSelectedBank] = useState(POPULAR_BANKS[0]);
  const [isProcessing, setIsProcessing] = useState(false);

  const cardDigits = cardNumber.replace(/\s/g, "");
  const cardNetwork = detectCardNetwork(cardDigits);
  const codAllowed = totals.amountPayable < 5000;

  const isPaymentValid = useMemo(() => {
    if (method === "upi") {
      return /^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim());
    }
    if (method === "card") {
      const validNum = cardDigits.length === 16;
      const validExp = /^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry);
      const validCvv = /^\d{3,4}$/.test(cardCvv);
      const validName = cardName.trim().length >= 2;
      return validNum && validExp && validCvv && validName;
    }
    if (method === "netbanking") {
      return selectedBank.length > 0;
    }
    if (method === "cod") {
      return codAllowed;
    }
    return false;
  }, [method, upiId, cardDigits, cardExpiry, cardCvv, cardName, selectedBank, codAllowed]);

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim() || !newLine1.trim() || !newCity.trim() || !newPincode.trim()) {
      return;
    }
    addAddress({
      name: newName.trim(),
      phone: newPhone.trim(),
      line1: newLine1.trim(),
      city: newCity.trim(),
      state: newState.trim() || "Karnataka",
      pincode: newPincode.trim(),
      tag: "New",
    });
    setShowNewAddressForm(false);
    setShowAddressPicker(false);
    setNewName("");
    setNewPhone("");
    setNewLine1("");
    setNewCity("");
    setNewState("");
    setNewPincode("");
  };

  const handlePay = () => {
    if (!isPaymentValid || isProcessing) return;
    setIsProcessing(true);

    let methodLabel = "";
    if (method === "upi") methodLabel = `UPI (${upiApp} · ${upiId.trim()})`;
    else if (method === "card") methodLabel = `${cardNetwork ?? "Card"} •••• ${cardDigits.slice(-4)}`;
    else if (method === "netbanking") methodLabel = `Net Banking (${selectedBank})`;
    else methodLabel = "Cash on Delivery";

    setTimeout(() => {
      placeOrder(methodLabel);
      clearBag();
      router.push("/success");
    }, 1200);
  };

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="h-72 animate-pulse rounded-2xl bg-zinc-200" />
      </div>
    );
  }

  if (bag.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-zinc-900">Your bag is empty</h1>
        <p className="mt-2 text-sm text-zinc-600">Add parts to your bag before checking out.</p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Browse Parts
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 pb-28 sm:px-6 sm:py-8 lg:pb-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950">
            Checkout &amp; Payment
          </h1>
          <p className="text-sm text-zinc-600">
            Mocked secure checkout — do not enter real card details.
          </p>
        </div>
        <Link href="/bag" className="text-sm font-semibold text-zinc-600 hover:text-zinc-900">
          ← Back to Bag
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Delivery Address */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">
                Delivery Address
              </h2>
              <button
                type="button"
                onClick={() => setShowAddressPicker((v) => !v)}
                className="text-sm font-semibold text-orange-600 hover:text-orange-700"
              >
                {showAddressPicker ? "Close" : "Change / Add"}
              </button>
            </div>

            <div className="mt-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
              <div className="flex items-center gap-2">
                <span className="font-bold text-zinc-900">{selectedAddress.name}</span>
                <span className="rounded bg-zinc-200 px-2 py-0.5 text-[11px] font-semibold text-zinc-700">
                  {selectedAddress.tag}
                </span>
              </div>
              <p className="mt-1 text-sm text-zinc-600">
                {selectedAddress.line1}, {selectedAddress.city}, {selectedAddress.state} -{" "}
                {selectedAddress.pincode}
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">{selectedAddress.phone}</p>
            </div>

            {showAddressPicker && (
              <div className="mt-4 space-y-3 border-t border-zinc-200 pt-4">
                <div className="space-y-2">
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${
                        addr.id === selectedAddress.id
                          ? "border-zinc-900 bg-zinc-50"
                          : "border-zinc-200"
                      }`}
                    >
                      <input
                        type="radio"
                        name="savedAddress"
                        checked={addr.id === selectedAddress.id}
                        onChange={() => {
                          selectAddress(addr.id);
                          setShowAddressPicker(false);
                        }}
                        className="mt-1 accent-zinc-900"
                      />
                      <div className="text-sm">
                        <p className="font-semibold text-zinc-900">
                          {addr.name} ({addr.tag})
                        </p>
                        <p className="text-xs text-zinc-600">
                          {addr.line1}, {addr.city} - {addr.pincode}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>

                {!showNewAddressForm ? (
                  <button
                    type="button"
                    onClick={() => setShowNewAddressForm(true)}
                    className="text-sm font-semibold text-orange-600 hover:text-orange-700"
                  >
                    + Add a new address
                  </button>
                ) : (
                  <form onSubmit={handleAddAddress} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Phone (+91 ...)"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      className="rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Street / Flat / Building"
                      value={newLine1}
                      onChange={(e) => setNewLine1(e.target.value)}
                      className="rounded-xl border border-zinc-200 px-3 py-2 text-sm sm:col-span-2"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                      className="rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Pincode"
                      value={newPincode}
                      onChange={(e) => setNewPincode(e.target.value)}
                      className="rounded-xl border border-zinc-200 px-3 py-2 text-sm"
                    />
                    <div className="flex gap-2 sm:col-span-2">
                      <button
                        type="submit"
                        className="rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white"
                      >
                        Save &amp; Use Address
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowNewAddressForm(false)}
                        className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-700"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </section>

          {/* Payment Methods */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-zinc-500">
              Payment Method
            </h2>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(
                [
                  { id: "upi", label: "UPI" },
                  { id: "card", label: "Card" },
                  { id: "netbanking", label: "Net Banking" },
                  { id: "cod", label: "Cash on Delivery" },
                ] as const
              ).map((tab) => {
                const active = method === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMethod(tab.id)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                      active
                        ? "border-zinc-950 bg-zinc-950 text-white"
                        : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              {method === "upi" && (
                <div className="space-y-4">
                  <div>
                    <p className="mb-2 text-xs font-semibold text-zinc-600">Select UPI App</p>
                    <div className="flex flex-wrap gap-2">
                      {(["Google Pay", "PhonePe", "Paytm"] as const).map((app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() => setUpiApp(app)}
                          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                            upiApp === app
                              ? "border-orange-600 bg-orange-50 text-orange-700"
                              : "border-zinc-200 bg-white text-zinc-700"
                          }`}
                        >
                          {app}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="upi-id" className="block text-xs font-semibold text-zinc-700">
                      UPI ID
                    </label>
                    <input
                      id="upi-id"
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourname@okaxis"
                      className="mt-1.5 w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
                    />
                    {upiId.length > 0 && !/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim()) && (
                      <p className="mt-1 text-xs text-red-600">
                        Enter a valid UPI ID (e.g. ritesh@okicici)
                      </p>
                    )}
                  </div>
                </div>
              )}

              {method === "card" && (
                <div className="space-y-3.5">
                  <div>
                    <div className="flex items-center justify-between">
                      <label htmlFor="card-num" className="block text-xs font-semibold text-zinc-700">
                        Card Number
                      </label>
                      {cardNetwork && (
                        <span className="rounded bg-zinc-900 px-2 py-0.5 text-[11px] font-bold text-white">
                          {cardNetwork}
                        </span>
                      )}
                    </div>
                    <input
                      id="card-num"
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="4111 1111 1111 1111"
                      className="mt-1.5 w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 font-mono text-sm focus:border-zinc-900 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="card-exp" className="block text-xs font-semibold text-zinc-700">
                        Expiry (MM/YY)
                      </label>
                      <input
                        id="card-exp"
                        type="text"
                        inputMode="numeric"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                        placeholder="08/28"
                        className="mt-1.5 w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 font-mono text-sm focus:border-zinc-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="card-cvv" className="block text-xs font-semibold text-zinc-700">
                        CVV
                      </label>
                      <input
                        id="card-cvv"
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                        placeholder="123"
                        className="mt-1.5 w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 font-mono text-sm focus:border-zinc-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="card-name" className="block text-xs font-semibold text-zinc-700">
                      Name on Card
                    </label>
                    <input
                      id="card-name"
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="Ritesh More"
                      className="mt-1.5 w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-900 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {method === "netbanking" && (
                <div className="space-y-4">
                  <div>
                    <p className="mb-2 text-xs font-semibold text-zinc-600">Popular Banks</p>
                    <div className="grid grid-cols-2 gap-2">
                      {POPULAR_BANKS.map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setSelectedBank(bank)}
                          className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold ${
                            selectedBank === bank
                              ? "border-orange-600 bg-orange-50 text-orange-800"
                              : "border-zinc-200 bg-white text-zinc-700"
                          }`}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="bank-select" className="block text-xs font-semibold text-zinc-700">
                      All Banks
                    </label>
                    <select
                      id="bank-select"
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm font-medium text-zinc-900"
                    >
                      {ALL_BANKS.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {method === "cod" && (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm">
                  {codAllowed ? (
                    <p className="text-zinc-700">
                      Pay <span className="font-bold">{formatINR(totals.amountPayable)}</span> in
                      cash or UPI upon delivery.
                    </p>
                  ) : (
                    <p className="font-semibold text-red-600">
                      Cash on Delivery is only available for orders under ₹5,000. Please choose UPI,
                      Card, or Net Banking.
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Desktop Side Panel Order Summary */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-zinc-200 bg-white p-5">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-zinc-500">
              Order Summary
            </h2>
            <PriceBreakdown />
            <button
              type="button"
              disabled={!isPaymentValid || isProcessing}
              onClick={handlePay}
              className="mt-5 w-full rounded-xl bg-zinc-950 py-3.5 text-sm font-bold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500"
            >
              {isProcessing
                ? "Processing Payment..."
                : `Pay ${formatINR(totals.amountPayable)}`}
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-200 bg-white p-4 shadow-lg lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div>
            <p className="text-xs text-zinc-500">Amount Payable</p>
            <p className="text-lg font-extrabold text-zinc-950">
              {formatINR(totals.amountPayable)}
            </p>
          </div>
          <button
            type="button"
            disabled={!isPaymentValid || isProcessing}
            onClick={handlePay}
            className="flex-1 max-w-xs rounded-xl bg-zinc-950 py-3 text-sm font-bold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500"
          >
            {isProcessing ? "Processing..." : `Pay ${formatINR(totals.amountPayable)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
