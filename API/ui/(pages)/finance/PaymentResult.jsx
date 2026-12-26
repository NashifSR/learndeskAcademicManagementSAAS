"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, XCircle, AlertCircle, Loader2 } from "lucide-react";

export default function PaymentResult() {
  const searchParams = useSearchParams();
  const tran_id = searchParams.get("tran_id");
  const urlStatus = searchParams.get("status");

  const [loading, setLoading] = useState(true);
  const [paymentData, setPaymentData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchTransactionStatus() {
      if (!tran_id) {
        setLoading(false);
        setError("No transaction ID found in URL.");
        return;
      }

      try {
        const res = await fetch(`/api/payment/status/${tran_id}`);
        const data = await res.json();

        if (res.ok) {
          setPaymentData(data);
        } else {
          setError(data.message || "Failed to fetch transaction status.");
        }
      } catch (err) {
        setError("An error occurred while verifying the payment.");
      } finally {
        setLoading(false);
      }
    }

    fetchTransactionStatus();
  }, [tran_id]);

  // Determine status (fallback to URL status if DB lookup fails or is pending)
  const status = paymentData?.status || urlStatus || "UNKNOWN";
  const isSuccess = status === "SUCCESS" || status === "VALID";
  const isCancelled = status === "CANCELLED";

  // Clear local storage cart items once the payment is successfully completed
  useEffect(() => {
    if (isSuccess) {
      localStorage.removeItem("cart"); // Replace "cart" with your specific local storage key if different
    }
  }, [isSuccess]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-brand-primary" />
        <p className="text-sm font-medium text-brand-muted">Verifying your transaction...</p>
      </div>
    );
  }

  return (
    <div className="card mx-auto mt-16 max-w-md rounded-2xl p-8 text-center">
      {isSuccess && (
        <div className="flex flex-col items-center space-y-4">
          <CheckCircle2 className="w-16 h-16 text-emerald-500" />
          <h1 className="page-title">Payment Successful!</h1>
          <p className="page-description">
            Your transaction has been verified and processed successfully.
          </p>
          {tran_id && (
            <div className="w-full rounded-lg bg-brand-bg p-3 font-mono text-xs text-brand-muted">
              Transaction ID: {tran_id}
            </div>
          )}
        </div>
      )}

      {isCancelled && (
        <div className="flex flex-col items-center space-y-4">
          <AlertCircle className="w-16 h-16 text-amber-500" />
          <h1 className="page-title">Payment Cancelled</h1>
          <p className="page-description">
            You cancelled the payment process. No charges were made.
          </p>
        </div>
      )}

      {!isSuccess && !isCancelled && (
        <div className="flex flex-col items-center space-y-4">
          <XCircle className="w-16 h-16 text-rose-500" />
          <h1 className="page-title">Payment Failed</h1>
          <p className="page-description">
            {error || "Something went wrong with your transaction. Please try again."}
          </p>
        </div>
      )}

      <div className="mt-8">
        <Link
          href="/dashboard"
          className="btn btn-primary w-full"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}