
"use client";

import React, { useMemo, useState } from "react";
import useAssets from "@/API/useAssets";
import {
  Receipt,
  Plus,
  Search,
  Wallet,
  CalendarDays,
  Upload,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  ExternalLink,
  Trash2,
} from "lucide-react";

const CATEGORIES = [
  "Salary",
  "Electricity",
  "Internet",
  "Water",
  "Rent",
  "Maintenance",
  "Office Supplies",
  "Equipment",
  "Transport",
  "Food & Refreshments",
  "Other",
];

const METHODS = [
  { value: "cash", label: "Cash" },
  { value: "bkash", label: "bKash" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "sslcommerz", label: "SSLCommerz" },
  { value: "other", label: "Other" },
];

const getToday = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

const formatAmount = (amount) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getReceiptUrl = (value) => {
  if (!value) return "";

  if (typeof value === "string") return value;

  if (Array.isArray(value)) {
    return getReceiptUrl(value[0]);
  }

  if (typeof value === "object") {
    return (
      value.secure_url ||
      value.url ||
      value.imageUrl ||
      value.src ||
      ""
    );
  }

  return "";
};

const getPaymentData = (asset) => asset?.data || {};

const inputClass =
  "w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2.5 text-sm text-brand-dark outline-none transition focus:border-brand-dark focus:ring-1 focus:ring-brand-dark";

const RecordPayment = () => {
  const {
    assets = [],
    loading,
    error,
    createAsset,
    deleteAsset,
  } = useAssets({
    type: "bill_payment",
    requireAuth: true,
    sort: { createdAt: -1 },
  });

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [form, setForm] = useState({
    recipient: "",
    category: "",
    description: "",
    amount: "",
    method: "cash",
    paymentDate: getToday(),
    transactionId: "",
  });

  const [receipt, setReceipt] = useState(null);

  const updateForm = (name, value) => {
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm({
      recipient: "",
      category: "",
      description: "",
      amount: "",
      method: "cash",
      paymentDate: getToday(),
      transactionId: "",
    });
    setReceipt(null);
    setSubmitError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    if (!form.recipient.trim()) {
      setSubmitError("Please enter the recipient name.");
      return;
    }

    if (!form.category) {
      setSubmitError("Please select an expense category.");
      return;
    }

    const amount = Number(form.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setSubmitError("Please enter a valid payment amount.");
      return;
    }

    if (!form.paymentDate) {
      setSubmitError("Please select the payment date.");
      return;
    }

    try {
      setSaving(true);
      setSubmitError("");
      setSuccess("");

      const payload = {
        type: "bill_payment",
        visibility: "private",
        data: {
          ...form,
          amount,
          recipient: form.recipient.trim(),
          description: form.description.trim(),
          transactionId: form.transactionId.trim(),
          status: "paid",
          recordedAt: new Date().toISOString(),
        },
      };

      const formData = new FormData();
      formData.append("data", JSON.stringify(payload));

      if (receipt) {
        formData.append("receipt", receipt);
      }

      await createAsset(formData);

      resetForm();
      setShowForm(false);
      setSuccess("Payment record saved successfully.");

    } catch (err) {
      setSubmitError(
        err?.response?.data?.error ||
          err?.message ||
          "Unable to save payment record."
      );
    } finally {
      setSaving(false);
    }
  };

  const currentMonthTotal = useMemo(() => {
    const now = new Date();

    return assets.reduce((total, asset) => {
      const data = getPaymentData(asset);
      const date = new Date(data.paymentDate);

      if (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      ) {
        return total + (Number(data.amount) || 0);
      }

      return total;
    }, 0);
  }, [assets]);

  const totalPaid = useMemo(
    () =>
      assets.reduce(
        (total, asset) =>
          total + (Number(getPaymentData(asset).amount) || 0),
        0
      ),
    [assets]
  );

  const filteredAssets = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...assets]
      .filter((asset) => {
        const data = getPaymentData(asset);

        const matchesSearch =
          !query ||
          [
            data.recipient,
            data.description,
            data.transactionId,
            data.category,
          ].some((value) =>
            String(value || "").toLowerCase().includes(query)
          );

        const matchesCategory =
          categoryFilter === "all" ||
          data.category === categoryFilter;

        return matchesSearch && matchesCategory;
      })
      .sort(
        (a, b) =>
          new Date(getPaymentData(b).paymentDate || 0) -
          new Date(getPaymentData(a).paymentDate || 0)
      );
  }, [assets, search, categoryFilter]);

  const handleDelete = async (asset) => {
    const data = getPaymentData(asset);

    const confirmed = window.confirm(
      `Delete the payment record for ${data.recipient || "this recipient"}?`
    );

    if (!confirmed) return;

    try {
      await deleteAsset(asset.id || asset._id);
      setSuccess("Payment record deleted.");
    } catch (err) {
      setSubmitError(
        err?.response?.data?.error ||
          err?.message ||
          "Unable to delete payment record."
      );
    }
  };

  return (
    <main className="page-container min-h-screen bg-brand-bg">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* HEADER */}
        <div className="page-header mb-0">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-brand-dark p-3 text-white">
              <Receipt size={22} />
            </div>

            <div>
              <h1 className="page-title">
                Pay Bills
              </h1>
              <p className="page-description">
                Record and manage your institution's outgoing payments.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((value) => !value);
              setSubmitError("");
            }}
            className="btn btn-primary"
          >
            {showForm ? <X size={16} /> : <Plus size={16} />}
            {showForm ? "Close Form" : "Record Payment"}
          </button>
        </div>

        {/* NOTIFICATIONS */}
        {success && (
          <div className="success-message flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs">
            <CheckCircle2 size={16} />
            {success}
            <button
              type="button"
              onClick={() => setSuccess("")}
              className="ml-auto"
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {submitError && (
          <div className="error-message flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs">
            <AlertCircle size={16} />
            {submitError}
          </div>
        )}

        {error && (
          <div className="error-message rounded-lg border border-red-200 bg-red-50 p-3 text-xs">
            Unable to load payment records.
          </div>
        )}

        {/* SUMMARY */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-brand-muted">
                Total Recorded Payments
              </p>
              <Receipt size={18} className="text-brand-muted" />
            </div>
            <p className="mt-3 text-2xl font-bold text-brand-dark">
              {assets.length}
            </p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-brand-muted">
                Paid This Month
              </p>
              <CalendarDays size={18} className="text-brand-muted" />
            </div>
            <p className="mt-3 text-2xl font-bold text-brand-dark">
              {formatAmount(currentMonthTotal)}
            </p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-brand-muted">
                Total Recorded Amount
              </p>
              <Wallet size={18} className="text-brand-muted" />
            </div>
            <p className="mt-3 text-2xl font-bold text-brand-dark">
              {formatAmount(totalPaid)}
            </p>
          </div>
        </div>

        {/* PAYMENT FORM */}
        {showForm && (
          <section className="card sm:p-7">
            <div className="mb-6">
              <h2 className="text-base font-bold text-brand-dark">
                Record a Paid Bill
              </h2>
              <p className="mt-1 text-xs text-brand-muted">
                Enter the payment details and attach proof of payment if available.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Recipient / Payee *
                  </label>
                  <input
                    required
                    value={form.recipient}
                    onChange={(e) =>
                      updateForm("recipient", e.target.value)
                    }
                    placeholder="e.g. Teacher name, DESCO, ISP"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Expense Category *
                  </label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) =>
                      updateForm("category", e.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="">Select category</option>
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Amount (BDT) *
                  </label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.amount}
                    onChange={(e) =>
                      updateForm("amount", e.target.value)
                    }
                    placeholder="0.00"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Payment Date *
                  </label>
                  <input
                    required
                    type="date"
                    value={form.paymentDate}
                    onChange={(e) =>
                      updateForm("paymentDate", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Payment Method *
                  </label>
                  <select
                    value={form.method}
                    onChange={(e) =>
                      updateForm("method", e.target.value)
                    }
                    className={inputClass}
                  >
                    {METHODS.map((method) => (
                      <option key={method.value} value={method.value}>
                        {method.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-brand-muted">
                    Select how the payment was made. This does not initiate a gateway transaction.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Transaction ID / Reference
                  </label>
                  <input
                    value={form.transactionId}
                    onChange={(e) =>
                      updateForm("transactionId", e.target.value)
                    }
                    placeholder="Optional"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-foreground">
                    Description / Payment Details
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      updateForm("description", e.target.value)
                    }
                    placeholder="What was this payment for?"
                    className={inputClass}
                  />
                </div>

                {/* RECEIPT UPLOAD */}
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-xs font-semibold text-foreground">
                    Receipt / Payment Proof
                  </label>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-brand-border bg-brand-bg p-6 text-center transition hover:bg-brand-bg">
                    {receipt ? (
                      <>
                        <ImageIcon size={25} className="text-green-600" />
                        <span className="mt-2 text-xs font-semibold text-foreground">
                          {receipt.name}
                        </span>
                        <span className="mt-1 text-[11px] text-brand-muted">
                          Click to replace image
                        </span>
                      </>
                    ) : (
                      <>
                        <Upload size={25} className="text-brand-muted" />
                        <span className="mt-2 text-xs font-semibold text-foreground">
                          Upload receipt photo
                        </span>
                        <span className="mt-1 text-[11px] text-brand-muted">
                          JPG, PNG or other image formats
                        </span>
                      </>
                    )}

                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        setReceipt(file);
                        e.target.value = "";
                      }}
                    />
                  </label>

                  {receipt && (
                    <button
                      type="button"
                      onClick={() => setReceipt(null)}
                      className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700"
                    >
                      <X size={13} />
                      Remove attachment
                    </button>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-brand-border pt-5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    resetForm();
                    setShowForm(false);
                  }}
                  className="rounded-lg border border-brand-border px-4 py-2.5 text-xs font-semibold text-brand-muted hover:bg-brand-bg disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-brand-dark px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark-hover disabled:opacity-50"
                >
                  {saving && (
                    <Loader2 size={15} className="animate-spin" />
                  )}
                  {saving ? "Saving..." : "Save Payment Record"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* PAYMENT HISTORY */}
        <section className="overflow-hidden rounded-xl border border-brand-border bg-brand-card shadow-sm">
          <div className="border-b border-brand-border p-5">
            <div className="mb-4">
              <h2 className="text-base font-bold text-brand-dark">
                Payment History
              </h2>
              <p className="mt-1 text-xs text-brand-muted">
                All recorded outgoing payments.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search recipient, description or reference..."
                  className={`${inputClass} pl-9`}
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={`${inputClass} sm:w-52`}
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 p-12 text-sm text-brand-muted">
              <Loader2 size={18} className="animate-spin" />
              Loading payment records...
            </div>
          ) : filteredAssets.length === 0 ? (
            <div className="p-12 text-center">
              <Receipt size={35} className="mx-auto text-brand-muted/50" />
              <h3 className="mt-3 text-sm font-semibold text-foreground">
                No payment records found
              </h3>
              <p className="mt-1 text-xs text-brand-muted">
                {assets.length
                  ? "Try changing your search or category filter."
                  : "Your recorded payments will appear here."}
              </p>
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-xs">
                  <thead className="bg-brand-bg text-brand-muted">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Date</th>
                      <th className="px-5 py-3 font-semibold">Recipient</th>
                      <th className="px-5 py-3 font-semibold">Category</th>
                      <th className="px-5 py-3 font-semibold">Method</th>
                      <th className="px-5 py-3 text-right font-semibold">Amount</th>
                      <th className="px-5 py-3 text-center font-semibold">Receipt</th>
                      <th className="px-5 py-3 text-right font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-brand-border">
                    {filteredAssets.map((asset) => {
                      const data = getPaymentData(asset);
                      const receiptUrl = getReceiptUrl(data.receipt);

                      return (
                        <tr
                          key={asset.id || asset._id}
                          className="transition hover:bg-brand-bg"
                        >
                          <td className="whitespace-nowrap px-5 py-4 text-brand-muted">
                            {formatDate(data.paymentDate)}
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-semibold text-brand-dark">
                              {data.recipient || "—"}
                            </p>
                            {data.description && (
                              <p className="mt-1 max-w-xs truncate text-[11px] text-brand-muted">
                                {data.description}
                              </p>
                            )}
                          </td>

                          <td className="px-5 py-4 text-brand-muted">
                            {data.category || "—"}
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-brand-muted">
                            {METHODS.find((m) => m.value === data.method)?.label ||
                              data.method ||
                              "—"}
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-right font-bold text-brand-dark">
                            {formatAmount(data.amount)}
                          </td>

                          <td className="px-5 py-4 text-center">
                            {receiptUrl ? (
                              <a
                                href={receiptUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-brand-primary hover:text-brand-primary/80"
                              >
                                <ImageIcon size={15} />
                                View
                                <ExternalLink size={11} />
                              </a>
                            ) : (
                              <span className="text-brand-muted/50">—</span>
                            )}
                          </td>

                          <td className="px-5 py-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleDelete(asset)}
                              className="rounded-md p-2 text-brand-muted transition hover:bg-red-50 hover:text-red-600"
                              title="Delete record"
                            >
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* MOBILE CARDS */}
              <div className="divide-y divide-brand-border md:hidden">
                {filteredAssets.map((asset) => {
                  const data = getPaymentData(asset);
                  const receiptUrl = getReceiptUrl(data.receipt);

                  return (
                    <div
                      key={asset.id || asset._id}
                      className="space-y-3 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-brand-dark">
                            {data.recipient || "—"}
                          </p>
                          <p className="mt-1 text-[11px] text-brand-muted">
                            {data.category} · {formatDate(data.paymentDate)}
                          </p>
                        </div>

                        <p className="whitespace-nowrap text-sm font-bold text-brand-dark">
                          {formatAmount(data.amount)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-xs text-brand-muted">
                        <span>
                          {METHODS.find((m) => m.value === data.method)?.label ||
                            data.method}
                        </span>

                        <div className="flex items-center gap-3">
                          {receiptUrl && (
                            <a
                              href={receiptUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 text-brand-primary"
                            >
                              <ImageIcon size={14} />
                              Receipt
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDelete(asset)}
                            className="text-red-500"
                            aria-label="Delete payment record"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      {data.description && (
                        <p className="text-xs text-brand-muted">
                          {data.description}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div className="border-t border-brand-border bg-brand-bg px-5 py-3 text-[11px] text-brand-muted">
            Showing {filteredAssets.length} of {assets.length} records
          </div>
        </section>
      </div>
    </main>
  );
};

export default RecordPayment;
