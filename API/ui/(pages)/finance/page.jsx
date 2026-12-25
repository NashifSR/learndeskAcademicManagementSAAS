"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import CheckOut from "@/components/CheckOut"; // adjust import path

// Reuse the same package catalog/helper from a shared config file so prices don't drift.
const PACKAGE_ITEMS = {
  "stu-tier-1": { id: "stu-tier-1", title: "Learner Base (Tier 1)", semester: "Demo BDT • 1 learner", price: 0, quantity: 1 },
  "stu-tier-2": { id: "stu-tier-2", title: "Learner Builder (Tier 2)", semester: "Demo BDT • 1 learner", price: 299, quantity: 1 },
  "stu-tier-3": { id: "stu-tier-3", title: "Learner Creator (Tier 3)", semester: "Demo BDT • 1 learner", price: 599, quantity: 1 },
  "tch-tier-1": { id: "tch-tier-1", title: "Solo Starter (Tier 1)", semester: "Demo BDT • 1 independent tutor", price: 499, quantity: 1 },
  "tch-tier-2": { id: "tch-tier-2", title: "Practice Builder (Tier 2)", semester: "Demo BDT • 1 independent tutor", price: 1199, quantity: 1 },
  "tch-tier-3": { id: "tch-tier-3", title: "Academy Pro (Tier 3)", semester: "Demo BDT • Solo + TA / cohorts", price: 2499, quantity: 1 },
  "org-tier-1": { id: "org-tier-1", title: "Core Campus (Tier 1)", semester: "Demo BDT • Up to 250 learners", price: 4999, quantity: 1 },
  "org-tier-2": { id: "org-tier-2", title: "Operations & Finance (Tier 2)", semester: "Demo BDT • Up to 1,500 learners", price: 9999, quantity: 1 },
};

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const packageId = searchParams.get("package");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!packageId) return;
    const pkg = PACKAGE_ITEMS[packageId];
    if (!pkg) return;
    setItems((prev) => (prev.some((i) => i.id === pkg.id) ? prev : [pkg]));
  }, [packageId]);

  const totalAmount = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0),
    [items]
  );

  const handleRemoveItem = (id) => {
    setItems((prev) => prev.filter((item) => (item.id || item.courseId) !== id));
  };

  const handleCheckout = async () => {
    setLoading(true);
    try {
      // Call your backend SSLCommerz init endpoint and redirect to GatewayPageURL
    } finally {
      setLoading(false);
    }
  };

  return (
    <CheckOut
      items={items}
      totalAmount={totalAmount}
      onRemoveItem={handleRemoveItem}
      onCheckout={handleCheckout}
      loading={loading}
    />
  );
}