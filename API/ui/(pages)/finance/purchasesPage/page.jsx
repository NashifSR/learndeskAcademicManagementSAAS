"use client";

import { useContext, useEffect, useState } from "react";
import { ShoppingBag, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { AuthContext } from "@/Auth/context/AuthContext";
import { MY_PURCHASES_URL, getAuthHeaders } from "@/API/config";

export default function PurchasesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useContext(AuthContext);

  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user?.email) {
      setLoading(false);
      return;
    }

    const fetchPurchases = async () => {
      try {
        setLoading(true);
        setError(null);
        const headers = await getAuthHeaders();
        const { data } = await axios.get(MY_PURCHASES_URL, {
          params: { email: user.email },
          headers,
        });
        setPurchases(Array.isArray(data?.purchases) ? data.purchases : []);
      } catch (err) {
        console.error("GET PURCHASES ERROR:", err);
        setError(err.response?.data?.error || "Failed to load your purchases.");
      } finally {
        setLoading(false);
      }
    };

    fetchPurchases();
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <main className="mx-auto max-w-5xl p-6">
        <p className="text-sm text-brand-muted">Loading purchases...</p>
      </main>
    );
  }

  return (
    <main className="page-container mx-auto max-w-5xl">
      {/* Header */}
      <div className="mb-6">
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="mb-4 flex items-center gap-2 text-xs font-medium text-brand-muted hover:text-brand-dark"
        >
          <ArrowLeft size={14} />
          Back to Dashboard
        </button>
        <h1 className="page-title text-xl">Purchase History</h1>
        <p className="page-description text-xs">
          View your completed purchases and payment details.
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-message mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!error && purchases.length === 0 && (
        <div className="card empty-state">
          <ShoppingBag size={32} className="mx-auto text-brand-muted/50" />
          <h2 className="mt-3 text-sm font-semibold text-brand-dark">
            No purchases yet
          </h2>
          <p className="mt-1 text-xs text-brand-muted">
            Your completed purchases will appear here.
          </p>
        </div>
      )}

      {/* Compact Purchases Table */}
      {!error && purchases.length > 0 && (
        <div className="table-container shadow-sm">
          <table className="table text-xs">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Items</th>
                <th>Date</th>
                <th className="text-right">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="text-foreground">
              {purchases.map((purchase) => (
                <tr key={purchase.tran_id}>
                  <td className="whitespace-nowrap font-mono text-[11px] font-medium text-brand-dark">
                    {purchase.tran_id}
                  </td>
                  <td>
                    <div className="flex flex-col gap-0.5">
                      {purchase.items?.map((item, idx) => (
                        <span
                          key={`${item.itemId}-${idx}`}
                          className="font-medium text-foreground"
                        >
                          {item.name}{" "}
                          <span className="font-normal text-brand-muted">
                            (×{item.quantity})
                          </span>
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="whitespace-nowrap text-brand-muted">
                    {purchase.purchasedAt
                      ? new Date(purchase.purchasedAt).toLocaleDateString(
                          undefined,
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          }
                        )
                      : "—"}
                  </td>
                  <td className="whitespace-nowrap text-right font-semibold text-brand-dark">
                    {purchase.amount} {purchase.currency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}