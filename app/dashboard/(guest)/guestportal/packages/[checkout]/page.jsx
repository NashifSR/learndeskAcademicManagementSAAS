"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import CheckOut from "@/API/ui/(pages)/finance/CheckOut";

function CheckoutPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialId = searchParams.get("id");
  const initialName = searchParams.get("name");
  const initialTier = searchParams.get("tier");
  const initialAudience = searchParams.get("audience");
  const initialSeats = searchParams.get("seats");
  const initialPriceRaw = searchParams.get("price");

  const [items, setItems] = useState(() => {
    if (!initialId && !initialName) return [];
    const isCustom = initialPriceRaw === "custom";
    return [
      {
        id: initialId || "selected-pkg",
        title: initialName || "Selected Package",
        semester: [initialAudience, initialTier, initialSeats]
          .filter(Boolean)
          .join(" • "),
        price: isCustom ? null : Number(initialPriceRaw) || 0,
        quantity: 1,
        isCustom,
      },
    ];
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const totalAmount = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  const handleRemoveItem = (id) => {
    setItems((prev) => prev.filter((item) => (item.id || item.courseId) !== id));
    setStatus("");
  };

  const handleCheckout = async () => {
    if (items.length === 0) return;

    const item = items[0];
    if (item.isCustom || item.price == null) {
      setStatus("Custom enterprise quote requested. Our team will follow up.");
      return;
    }

    if (totalAmount <= 0) {
      setStatus("Free tier selected — no SSLCommerz payment required.");
      return;
    }

    setLoading(true);
    setStatus("");
    try {
      const res = await fetch("/api/payments/sslcommerz/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          totalAmount,
          currency: "BDT",
        }),
      });
      const data = await res.json();
      if (data?.GatewayPageURL) {
        window.location.href = data.GatewayPageURL;
        return;
      }
      setStatus(data?.error || "Could not start SSLCommerz session.");
    } catch {
      setStatus("Failed to connect to payment service.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <CheckOut
        items={items}
        totalAmount={totalAmount}
        onRemoveItem={handleRemoveItem}
        onCheckout={handleCheckout}
        loading={loading}
      />

      {status && (
        <div className="mx-auto max-w-3xl px-4 pb-10">
          <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700">
            <span>{status}</span>
            {totalAmount <= 0 && items.length > 0 && !items[0]?.isCustom && (
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="font-semibold underline"
              >
                Continue
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Loading checkout...</div>}>
      <CheckoutPageInner />
    </Suspense>
  );
}