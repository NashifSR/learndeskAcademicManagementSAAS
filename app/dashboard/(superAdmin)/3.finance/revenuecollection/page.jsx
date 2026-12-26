
"use client";

import React, { useMemo, useState } from "react";
import useAssets from "@/API/useAssets";
import {
  TrendingUp,
  Plus,
  Search,
  Wallet,
  CalendarDays,
  Receipt,
  Upload,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  ExternalLink,
  Trash2,
  GraduationCap,
  HandCoins,
} from "lucide-react";

const CATEGORIES = [
  "Donation",
  "Sales",
  "Grant",
  "Rent Income",
  "Service Income",
  "Other",
];

const METHODS = [
  { value: "cash", label: "Cash" },
  { value: "bkash", label: "bKash" },
  { value: "nagad", label: "Nagad" },
  { value: "bank", label: "Bank Transfer" },
  { value: "other", label: "Other" },
];

const getToday = () => {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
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

const inputClass =
  "w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2.5 text-sm text-brand-dark outline-none transition focus:border-brand-dark focus:ring-1 focus:ring-brand-dark";

const RevenueCollection = () => {
  // Existing student fee payments.
  const {
    assets: feePayments = [],
    loading: feeLoading,
    error: feeError,
  } = useAssets({
    type: "fee_payments",
    requireAuth: true,
  });

  // Other income recorded directly by the admin.
  const {
    assets: otherIncome = [],
    loading: incomeLoading,
    error: incomeError,
    createAsset,
    deleteAsset,
  } = useAssets({
    type: "revenue_collection",
    requireAuth: true,
  });

  const loading = feeLoading || incomeLoading;
  const error = feeError || incomeError;

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");

  const [form, setForm] = useState({
    receivedFrom: "",
    category: "",
    description: "",
    amount: "",
    method: "cash",
    paymentDate: getToday(),
    transactionId: "",
  });

  const [proof, setProof] = useState(null);

  const updateForm = (name, value) => {
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm({
      receivedFrom: "",
      category: "",
      description: "",
      amount: "",
      method: "cash",
      paymentDate: getToday(),
      transactionId: "",
    });

    setProof(null);
    setSubmitError("");
  };

  // Save non-student income.
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    if (!form.receivedFrom.trim()) {
      setSubmitError("Please enter who the money was received from.");
      return;
    }

    if (!form.category) {
      setSubmitError("Please select an income category.");
      return;
    }

    const amount = Number(form.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setSubmitError("Please enter a valid amount.");
      return;
    }

    if (!form.paymentDate) {
      setSubmitError("Please select the received date.");
      return;
    }

    try {
      setSaving(true);
      setSubmitError("");
      setSuccess("");

      const payload = {
        type: "revenue_collection",
        visibility: "private",
        data: {
          ...form,
          receivedFrom: form.receivedFrom.trim(),
          description: form.description.trim(),
          transactionId: form.transactionId.trim(),
          amount,
          status: "received",
          recordedAt: new Date().toISOString(),
        },
      };

      const formData = new FormData();
      formData.append("data", JSON.stringify(payload));

      if (proof) {
        formData.append("proof", proof);
      }

      await createAsset(formData);

      resetForm();
      setShowForm(false);
      setSuccess("Income record saved successfully.");
    } catch (err) {
      setSubmitError(
        err?.response?.data?.error ||
          err?.message ||
          "Unable to save income record."
      );
    } finally {
      setSaving(false);
    }
  };

  // Normalize both sources into one history.
  const allRevenue = useMemo(() => {
    const studentRecords = feePayments.map((asset) => {
      const data = asset.data || {};

      return {
        id: asset.id || asset._id,
        source: "student",
        receivedFrom: data.studentName || "Student",
        category: "Student Fees",
        description: data.note || "",
        amount: Number(data.amount) || 0,
        paymentDate: data.paymentDate,
        method: data.paymentMethod,
        transactionId: data.transactionId || "",
        receipt: getReceiptUrl(data.proof || asset.proof),
        originalAsset: asset,
      };
    });

    const otherRecords = otherIncome.map((asset) => {
      const data = asset.data || {};

      return {
        id: asset.id || asset._id,
        source: "other",
        receivedFrom: data.receivedFrom || "—",
        category: data.category || "Other",
        description: data.description || "",
        amount: Number(data.amount) || 0,
        paymentDate: data.paymentDate,
        method: data.method,
        transactionId: data.transactionId || "",
        receipt: getReceiptUrl(
          data.proof || asset.proof || data.receipt
        ),
        originalAsset: asset,
      };
    });

    return [...studentRecords, ...otherRecords].sort(
      (a, b) =>
        new Date(b.paymentDate || 0) -
        new Date(a.paymentDate || 0)
    );
  }, [feePayments, otherIncome]);

  const totalRevenue = useMemo(
    () =>
      allRevenue.reduce(
        (total, item) => total + item.amount,
        0
      ),
    [allRevenue]
  );

  const studentRevenue = useMemo(
    () =>
      allRevenue
        .filter((item) => item.source === "student")
        .reduce((total, item) => total + item.amount, 0),
    [allRevenue]
  );

  const otherRevenue = useMemo(
    () =>
      allRevenue
        .filter((item) => item.source === "other")
        .reduce((total, item) => total + item.amount, 0),
    [allRevenue]
  );

  const currentMonthRevenue = useMemo(() => {
    const now = new Date();

    return allRevenue.reduce((total, item) => {
      const date = new Date(item.paymentDate);

      if (
        !Number.isNaN(date.getTime()) &&
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      ) {
        return total + item.amount;
      }

      return total;
    }, 0);
  }, [allRevenue]);

  const filteredRevenue = useMemo(() => {
    const query = search.trim().toLowerCase();

    return allRevenue.filter((item) => {
      const matchesSearch =
        !query ||
        [
          item.receivedFrom,
          item.description,
          item.category,
          item.transactionId,
        ].some((value) =>
          String(value || "").toLowerCase().includes(query)
        );

      const matchesSource =
        sourceFilter === "all" ||
        item.source === sourceFilter;

      return matchesSearch && matchesSource;
    });
  }, [allRevenue, search, sourceFilter]);

  const handleDelete = async (item) => {
    if (item.source !== "other") return;

    const confirmed = window.confirm(
      `Delete the income record from ${item.receivedFrom}?`
    );

    if (!confirmed) return;

    try {
      await deleteAsset(item.id);
      setSuccess("Income record deleted.");
    } catch (err) {
      setSubmitError(
        err?.response?.data?.error ||
          err?.message ||
          "Unable to delete income record."
      );
    }
  };

  const methodLabel = (method) =>
    METHODS.find((item) => item.value === method)?.label ||
    method ||
    "—";

  return (
    <main className="page-container min-h-screen bg-brand-bg">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* HEADER */}
        <div className="page-header mb-0">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-brand-dark p-3 text-white">
              <TrendingUp size={22} />
            </div>

            <div>
              <h1 className="page-title">
                Revenue Collection
              </h1>
              <p className="page-description">
                Track all money received by your institution.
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
            {showForm ? "Close Form" : "Record Other Income"}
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
            Unable to load some revenue records. Check the student fee and other income records.
          </div>
        )}

        {/* SUMMARY */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="card">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-brand-muted">
                Total Revenue
              </p>
              <Wallet size={18} className="text-brand-muted" />
            </div>
            <p className="mt-3 text-xl font-bold text-brand-dark">
              {formatAmount(totalRevenue)}
            </p>
            <p className="mt-1 text-[11px] text-brand-muted">
              All recorded income
            </p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-brand-muted">
                Student Payments
              </p>
              <GraduationCap size={18} className="text-brand-muted" />
            </div>
            <p className="mt-3 text-xl font-bold text-brand-dark">
              {formatAmount(studentRevenue)}
            </p>
            <p className="mt-1 text-[11px] text-brand-muted">
              From Fee Management
            </p>
          </div>

          <div className="rounded-xl border border-brand-border bg-brand-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-brand-muted">
                Other Income
              </p>
              <HandCoins size={18} className="text-brand-muted" />
            </div>
            <p className="mt-3 text-xl font-bold text-brand-dark">
              {formatAmount(otherRevenue)}
            </p>
            <p className="mt-1 text-[11px] text-brand-muted">
              Donations, sales and other receipts
            </p>
          </div>

          <div className="rounded-xl border border-brand-border bg-brand-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-brand-muted">
                Received This Month
              </p>
              <CalendarDays size={18} className="text-brand-muted" />
            </div>
            <p className="mt-3 text-xl font-bold text-brand-dark">
              {formatAmount(currentMonthRevenue)}
            </p>
            <p className="mt-1 text-[11px] text-brand-muted">
              Based on payment dates
            </p>
          </div>
        </div>

        {/* OTHER INCOME FORM */}
        {showForm && (
          <section className="rounded-xl border border-brand-border bg-brand-card p-5 shadow-sm sm:p-7">
            <div className="mb-6">
              <h2 className="text-base font-bold text-brand-dark">
                Record Other Income
              </h2>
              <p className="mt-1 text-xs text-brand-muted">
                Record donations, sales, grants and other money received outside student fee payments.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Received From *
                  </label>
                  <input
                    required
                    value={form.receivedFrom}
                    onChange={(e) =>
                      updateForm("receivedFrom", e.target.value)
                    }
                    placeholder="Person, organization or customer"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    Income Category *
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
                    Received Date *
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
                    Payment Method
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
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      updateForm("description", e.target.value)
                    }
                    placeholder="Additional details about this income..."
                    className={inputClass}
                  />
                </div>

                {/* PROOF UPLOAD */}
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-xs font-semibold text-foreground">
                    Receipt / Payment Proof
                  </label>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-brand-border bg-brand-bg p-6 text-center transition hover:bg-brand-bg">
                    {proof ? (
                      <>
                        <ImageIcon size={25} className="text-green-600" />
                        <span className="mt-2 text-xs font-semibold text-foreground">
                          {proof.name}
                        </span>
                        <span className="mt-1 text-[11px] text-brand-muted">
                          Click to replace
                        </span>
                      </>
                    ) : (
                      <>
                        <Upload size={25} className="text-brand-muted" />
                        <span className="mt-2 text-xs font-semibold text-foreground">
                          Upload receipt or payment proof
                        </span>
                        <span className="mt-1 text-[11px] text-brand-muted">
                          Image formats
                        </span>
                      </>
                    )}

                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        setProof(e.target.files?.[0] || null);
                        e.target.value = "";
                      }}
                    />
                  </label>

                  {proof && (
                    <button
                      type="button"
                      onClick={() => setProof(null)}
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
                  {saving ? "Saving..." : "Save Income Record"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* REVENUE HISTORY */}
        <section className="overflow-hidden rounded-xl border border-brand-border bg-brand-card shadow-sm">
          <div className="border-b border-brand-border p-5">
            <div className="mb-4">
              <h2 className="text-base font-bold text-brand-dark">
                Revenue History
              </h2>
              <p className="mt-1 text-xs text-brand-muted">
                Student payments and all other recorded income.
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
                  placeholder="Search name, category or reference..."
                  className={`${inputClass} pl-9`}
                />
              </div>

              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className={`${inputClass} sm:w-52`}
              >
                <option value="all">All Income</option>
                <option value="student">Student Payments</option>
                <option value="other">Other Income</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 p-12 text-sm text-brand-muted">
              <Loader2 size={18} className="animate-spin" />
              Loading revenue records...
            </div>
          ) : filteredRevenue.length === 0 ? (
            <div className="p-12 text-center">
              <Receipt size={35} className="mx-auto text-brand-muted/50" />
              <h3 className="mt-3 text-sm font-semibold text-foreground">
                No revenue records found
              </h3>
              <p className="mt-1 text-xs text-brand-muted">
                {allRevenue.length
                  ? "Try changing your search or filter."
                  : "Received payments will appear here."}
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
                      <th className="px-5 py-3 font-semibold">Received From</th>
                      <th className="px-5 py-3 font-semibold">Category</th>
                      <th className="px-5 py-3 font-semibold">Source</th>
                      <th className="px-5 py-3 font-semibold">Method</th>
                      <th className="px-5 py-3 text-right font-semibold">
                        Amount
                      </th>
                      <th className="px-5 py-3 text-center font-semibold">
                        Proof
                      </th>
                      <th className="px-5 py-3 text-right font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-brand-border">
                    {filteredRevenue.map((item) => (
                      <tr
                        key={`${item.source}-${item.id}`}
                        className="transition hover:bg-brand-bg"
                      >
                        <td className="whitespace-nowrap px-5 py-4 text-brand-muted">
                          {formatDate(item.paymentDate)}
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-semibold text-brand-dark">
                            {item.receivedFrom}
                          </p>
                          {item.description && (
                            <p className="mt-1 max-w-xs truncate text-[11px] text-brand-muted">
                              {item.description}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4 text-brand-muted">
                          {item.category}
                        </td>

                        <td className="px-5 py-4">
                          {item.source === "student" ? (
                            <span className="rounded-full bg-brand-primary/10 px-2 py-1 text-[10px] font-semibold text-brand-primary">
                              Student Fee
                            </span>
                          ) : (
                            <span className="rounded-full bg-purple-50 px-2 py-1 text-[10px] font-semibold text-purple-700">
                              Other Income
                            </span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-brand-muted">
                          {methodLabel(item.method)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-right font-bold text-brand-dark">
                          {formatAmount(item.amount)}
                        </td>

                        <td className="px-5 py-4 text-center">
                          {item.receipt ? (
                            <a
                              href={item.receipt}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-brand-primary hover:text-brand-primary/80"
                            >
                              <ImageIcon size={14} />
                              View
                              <ExternalLink size={11} />
                            </a>
                          ) : (
                            <span className="text-brand-muted/50">—</span>
                          )}
                        </td>

                        <td className="px-5 py-4 text-right">
                          {item.source === "other" ? (
                            <button
                              type="button"
                              onClick={() => handleDelete(item)}
                              title="Delete record"
                              className="rounded-md p-2 text-brand-muted transition hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={15} />
                            </button>
                          ) : (
                            <span className="text-[10px] text-brand-muted">
                              Fee Management
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBILE CARDS */}
              <div className="divide-y divide-brand-border md:hidden">
                {filteredRevenue.map((item) => (
                  <div
                    key={`${item.source}-${item.id}`}
                    className="space-y-3 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-brand-dark">
                          {item.receivedFrom}
                        </p>
                        <p className="mt-1 text-[11px] text-brand-muted">
                          {item.category} · {formatDate(item.paymentDate)}
                        </p>
                      </div>

                      <p className="whitespace-nowrap text-sm font-bold text-brand-dark">
                        {formatAmount(item.amount)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-xs text-brand-muted">
                      <span>
                        {item.source === "student"
                          ? "Student Fee"
                          : "Other Income"}{" "}
                        · {methodLabel(item.method)}
                      </span>

                      <div className="flex items-center gap-3">
                        {item.receipt && (
                          <a
                            href={item.receipt}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 text-brand-primary"
                          >
                            <ImageIcon size={14} />
                            Proof
                          </a>
                        )}

                        {item.source === "other" && (
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="text-red-500"
                            aria-label="Delete income record"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </div>

                    {item.description && (
                      <p className="text-xs text-brand-muted">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="border-t border-brand-border bg-brand-bg px-5 py-3 text-[11px] text-brand-muted">
            Showing {filteredRevenue.length} of {allRevenue.length} records
          </div>
        </section>
      </div>
    </main>
  );
};

export default RevenueCollection;
