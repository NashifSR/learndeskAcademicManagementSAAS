
"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  Receipt,
  CreditCard,
  CalendarDays,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";

// Adjust this import to the actual location of your usePayment hook.
import usePayment from "@/API/usePayment";

const formatAmount = (amount, currency = "BDT") => {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusDetails = (status) => {
  switch (String(status || "").toUpperCase()) {
    case "SUCCESS":
      return {
        label: "Successful",
        className: "bg-green-50 text-green-700",
        icon: CheckCircle2,
      };

    case "PENDING":
      return {
        label: "Pending",
        className: "bg-yellow-50 text-yellow-700",
        icon: Clock,
      };

    case "ON_HOLD":
      return {
        label: "On Hold",
        className: "bg-orange-50 text-orange-700",
        icon: Clock,
      };

    case "CANCELLED":
      return {
        label: "Cancelled",
        className: "bg-gray-100 text-gray-600",
        icon: XCircle,
      };

    case "EXPIRED":
      return {
        label: "Expired",
        className: "bg-gray-100 text-gray-600",
        icon: XCircle,
      };

    case "INIT_FAILED":
    case "FAILED":
      return {
        label: "Failed",
        className: "bg-red-50 text-red-700",
        icon: XCircle,
      };

    default:
      return {
        label: status || "Unknown",
        className: "bg-gray-100 text-gray-600",
        icon: AlertCircle,
      };
  }
};

const PaymentHistory = () => {
  const {
    getPaymentHistory,
    historyLoading,
    historyError,
  } = usePayment();

  const [payments, setPayments] = useState([]);
  const [loadError, setLoadError] = useState("");

  const loadPayments = useCallback(async () => {
    setLoadError("");

    try {
      const result = await getPaymentHistory();
      setPayments(result);
    } catch (error) {
      setLoadError(error.message || "Unable to load payment history.");
    }
  }, [getPaymentHistory]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const successfulPayments = payments.filter(
    (payment) => payment.status === "SUCCESS",
  );

  const totalPaid = successfulPayments.reduce(
    (total, payment) => total + (Number(payment.amount) || 0),
    0,
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Payment History
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View your transactions and payment status.
          </p>
        </div>

        <button
          type="button"
          onClick={loadPayments}
          disabled={historyLoading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={historyLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Transactions</p>
            <Receipt className="text-gray-400" size={20} />
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">
            {payments.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Successful Payments</p>
            <CheckCircle2 className="text-green-600" size={20} />
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">
            {successfulPayments.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Paid</p>
            <CreditCard className="text-gray-400" size={20} />
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">
            {formatAmount(totalPaid)}
          </p>
        </div>
      </div>

      {/* Error */}
      {(loadError || historyError) && (
        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          <span>{loadError || historyError}</span>
        </div>
      )}

      {/* Payment Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-5 py-4">
          <h2 className="font-semibold text-gray-900">
            Transactions
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Your most recent payments appear first.
          </p>
        </div>

        {historyLoading && payments.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-gray-500">
            <Loader2 size={28} className="animate-spin" />
            <p className="text-sm">Loading payment history...</p>
          </div>
        ) : payments.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-3 rounded-full bg-gray-100 p-4">
              <Receipt size={28} className="text-gray-400" />
            </div>
            <h3 className="font-medium text-gray-900">
              No transactions found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Your payment transactions will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Transaction</th>
                    <th className="px-5 py-3 font-medium">Purpose</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Gateway</th>
                    <th className="px-5 py-3 font-medium">Amount</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {payments.map((payment) => {
                    const status = getStatusDetails(payment.status);
                    const StatusIcon = status.icon;

                    return (
                      <tr
                        key={payment.tran_id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <p className="font-medium text-gray-900">
                            {payment.tran_id}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {payment.projectId}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-gray-700">
                          {payment.description || payment.purpose || "—"}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {formatDate(payment.createdAt)}
                        </td>

                        <td className="px-5 py-4 capitalize text-gray-600">
                          {payment.gateway || "—"}
                        </td>

                        <td className="px-5 py-4 font-medium text-gray-900">
                          {formatAmount(payment.amount, payment.currency)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}
                          >
                            <StatusIcon size={13} />
                            {status.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-gray-100 md:hidden">
              {payments.map((payment) => {
                const status = getStatusDetails(payment.status);
                const StatusIcon = status.icon;

                return (
                  <div key={payment.tran_id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-all text-sm font-medium text-gray-900">
                          {payment.tran_id}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {payment.description || payment.purpose || "Payment"}
                        </p>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${status.className}`}
                      >
                        <StatusIcon size={12} />
                        {status.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="text-xs text-gray-500">Amount</p>
                      <p className="font-semibold text-gray-900">
                        {formatAmount(payment.amount, payment.currency)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span className="capitalize">
                        {payment.gateway || "—"}
                      </span>
                      <span className="flex items-center gap-1">
                        <CalendarDays size={13} />
                        {formatDate(payment.createdAt)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentHistory;
