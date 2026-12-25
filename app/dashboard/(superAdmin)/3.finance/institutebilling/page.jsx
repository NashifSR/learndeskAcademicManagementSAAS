
"use client";

import React, { useMemo, useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  HandCoins,
  Receipt,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  CalendarDays,
  Settings,
  Tags,
  ChartNoAxesCombined,
  Clock,
  FileText,
  ChevronRight,
  Banknote,
  CircleAlert,
  Download,
  Loader2,
  RefreshCw,
  ExternalLink,
} from "lucide-react";

import useAssets from "@/API/useAssets";

// ============================================================
// HELPERS
// ============================================================

const getAssetData = (asset) => {
  if (!asset) return {};

  const data = asset.data;

  // Supports both direct asset data and wrapped data structures.
  if (data?.data && typeof data.data === "object") {
    return data.data;
  }

  return data && typeof data === "object" ? data : {};
};

const getAssetId = (asset) => asset?.id || asset?._id;

const getStudentName = (studentData) => {
  return (
    studentData?.studentNameEn ||
    studentData?.studentNameBn ||
    studentData?.name ||
    "Unnamed Student"
  );
};

const getDateValue = (payment) => {
  const data = getAssetData(payment);

  return data.paymentDate || payment?.createdAt || payment?.updatedAt || null;
};

const parseDate = (value) => {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return "—";
  }

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(amount));
};

const formatDate = (value) => {
  const date = parseDate(value);

  if (!date) return "—";

  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

const formatPaymentMethod = (method) => {
  if (!method) return "Not specified";

  const labels = {
    cash: "Cash",
    bkash: "bKash",
    nagad: "Nagad",
    bank: "Bank",
    other: "Other",
  };

  return labels[method] || method;
};

const getPeriodRange = (period) => {
  const now = new Date();

  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  if (period === "this_month") {
    start.setDate(1);
  }

  if (period === "last_month") {
    start.setDate(1);
    start.setMonth(start.getMonth() - 1);

    end.setDate(0);
  }

  if (period === "this_quarter") {
    const quarterStartMonth = Math.floor(now.getMonth() / 3) * 3;

    start.setMonth(quarterStartMonth, 1);
  }

  if (period === "this_year") {
    start.setMonth(0, 1);
  }

  if (period === "all_time") {
    return {
      start: null,
      end: null,
    };
  }

  return { start, end };
};

const EmptyState = ({ icon: Icon, title, description }) => (
  <div className="flex flex-col items-center justify-center py-10 text-center">
    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
      <Icon size={22} />
    </div>

    <h4 className="text-sm font-semibold text-slate-700">{title}</h4>

    <p className="mt-1 max-w-xs text-xs leading-5 text-slate-400">
      {description}
    </p>
  </div>
);

// ============================================================
// COMPONENT
// ============================================================

const InstituteBilling = () => {
  const [period, setPeriod] = useState("this_month");

  // Student payments recorded from StudentProfileDetails.
  const {
    assets: paymentAssets = [],
    loading: paymentsLoading,
    error: paymentsError,
    getAssets: refreshPayments,
  } = useAssets({
    type: "fee_payments",
    sort: { createdAt: -1 },
    pagination: { page: 1, limit: 500 },
  });

  // Used to resolve student names when they are not stored in payments.
  const {
    assets: studentAssets = [],
    loading: studentsLoading,
  } = useAssets({
    type: "student",
    pagination: { page: 1, limit: 1000 },
  });

  const loading = paymentsLoading || studentsLoading;

  // ----------------------------------------------------------
  // STUDENT LOOKUP
  // ----------------------------------------------------------

  const studentLookup = useMemo(() => {
    const lookup = {};

    studentAssets.forEach((student) => {
      const id = getAssetId(student);

      if (!id) return;

      lookup[String(id)] = getStudentName(getAssetData(student));
    });

    return lookup;
  }, [studentAssets]);

  // ----------------------------------------------------------
  // NORMALIZE PAYMENT RECORDS
  // ----------------------------------------------------------

  const allPayments = useMemo(() => {
    return paymentAssets
      .map((payment) => {
        const data = getAssetData(payment);

        const studentId = data.studentId || data.student_id || "";

        const studentName =
          data.studentName ||
          data.name ||
          studentLookup[String(studentId)] ||
          "Unknown Student";

        const amount = Number(data.amount || 0);

        return {
          id: getAssetId(payment),
          studentId,
          studentName,
          amount,
          paymentDate: getDateValue(payment),
          paymentMethod: data.paymentMethod || "",
          note: data.note || "",
          proof: data.proof || null,
          status: data.status || "recorded",
          createdAt: payment.createdAt || null,
        };
      })
      .filter((payment) => payment.id);
  }, [paymentAssets, studentLookup]);

  // ----------------------------------------------------------
  // FILTER BY SELECTED PERIOD
  // ----------------------------------------------------------

  const periodPayments = useMemo(() => {
    const { start, end } = getPeriodRange(period);

    return allPayments.filter((payment) => {
      const date = parseDate(payment.paymentDate);

      // If the payment has no usable date, don't include it
      // in date-based totals.
      if (!date) return false;

      if (start && date < start) return false;
      if (end && date > end) return false;

      return true;
    });
  }, [allPayments, period]);

  // ----------------------------------------------------------
  // FINANCIAL TOTALS
  // ----------------------------------------------------------

  const financialData = useMemo(() => {
    const totalCollections = periodPayments.reduce(
      (total, payment) => total + payment.amount,
      0
    );

    const validPayments = periodPayments.filter(
      (payment) => payment.amount > 0
    );

    return {
      income: totalCollections,
      paymentCount: validPayments.length,
      expenses: null,
      outstanding: null,
      balance: null,
      transactions: [...periodPayments].sort((a, b) => {
        const dateA = parseDate(a.paymentDate)?.getTime() || 0;
        const dateB = parseDate(b.paymentDate)?.getTime() || 0;

        return dateB - dateA;
      }),
    };
  }, [periodPayments]);

  // ----------------------------------------------------------
  // PAYMENT METHOD BREAKDOWN
  // ----------------------------------------------------------

  const incomeBreakdown = useMemo(() => {
    const groups = {};

    periodPayments.forEach((payment) => {
      const method = payment.paymentMethod || "unspecified";

      if (!groups[method]) {
        groups[method] = {
          name: formatPaymentMethod(method),
          amount: 0,
          count: 0,
        };
      }

      groups[method].amount += payment.amount;
      groups[method].count += 1;
    });

    return Object.values(groups).sort(
      (a, b) => b.amount - a.amount
    );
  }, [periodPayments]);

  // ----------------------------------------------------------
  // MONTHLY COLLECTION SUMMARY
  // ----------------------------------------------------------

  const monthlySummary = useMemo(() => {
    const months = [];

    const now = new Date();
    const monthCount =
      period === "this_month" || period === "last_month"
        ? 1
        : period === "this_quarter"
        ? 3
        : period === "this_year"
        ? 12
        : 6;

    for (let i = monthCount - 1; i >= 0; i--) {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - i,
        1
      );

      if (period === "last_month") {
        date.setMonth(now.getMonth() - 1);
      }

      const year = date.getFullYear();
      const month = date.getMonth();

      const amount = periodPayments
        .filter((payment) => {
          const paymentDate = parseDate(payment.paymentDate);

          return (
            paymentDate &&
            paymentDate.getFullYear() === year &&
            paymentDate.getMonth() === month
          );
        })
        .reduce((total, payment) => total + payment.amount, 0);

      const label = new Intl.DateTimeFormat("en-BD", {
        month: "short",
        year: monthCount > 1 ? "2-digit" : undefined,
      }).format(date);

      months.push({
        label,
        amount,
      });
    }

    return months;
  }, [periodPayments, period]);

  const maximumMonthlyAmount = Math.max(
    ...monthlySummary.map((item) => item.amount),
    1
  );

  // ----------------------------------------------------------
  // SUMMARY CARDS
  // ----------------------------------------------------------

  const summaryCards = [
    {
      title: "Student Collections",
      value: financialData.income,
      description: `${financialData.paymentCount} recorded payments`,
      icon: TrendingUp,
      color: "emerald",
    },
    {
      title: "Total Expenses",
      value: financialData.expenses,
      description: "Expense records not connected",
      icon: TrendingDown,
      color: "orange",
    },
    {
      title: "Outstanding Fees",
      value: financialData.outstanding,
      description: "Requires assigned student fees",
      icon: HandCoins,
      color: "blue",
    },
    {
      title: "Net Balance",
      value: financialData.balance,
      description: "Requires income and expense records",
      icon: Wallet,
      color: "violet",
    },
  ];

  // ----------------------------------------------------------
  // MANAGEMENT SECTIONS
  // ----------------------------------------------------------

  const managementSections = [
    {
      title: "Fee Structure",
      description:
        "Configure fees, charges and pricing for classes and services.",
      icon: Tags,
      color: "blue",
    },
    {
      title: "Fee Collection",
      description:
        "Record student payments and manage fee collections.",
      icon: Banknote,
      color: "emerald",
    },
    {
      title: "Expenses",
      description:
        "Manage salaries, utilities, supplies and other expenses.",
      icon: Receipt,
      color: "orange",
    },
    {
      title: "Outstanding Dues",
      description:
        "Track unpaid fees, partial payments and overdue balances.",
      icon: Clock,
      color: "rose",
    },
    {
      title: "Financial Reports",
      description:
        "Review income, expenses, collections and financial trends.",
      icon: ChartNoAxesCombined,
      color: "violet",
    },
    {
      title: "Financial Settings",
      description:
        "Configure payment methods, financial categories and rules.",
      icon: Settings,
      color: "slate",
    },
  ];

  const colorClasses = {
    emerald: {
      icon: "bg-emerald-50 text-emerald-600",
      accent: "text-emerald-600",
    },
    orange: {
      icon: "bg-orange-50 text-orange-600",
      accent: "text-orange-600",
    },
    blue: {
      icon: "bg-blue-50 text-blue-600",
      accent: "text-blue-600",
    },
    violet: {
      icon: "bg-violet-50 text-violet-600",
      accent: "text-violet-600",
    },
    rose: {
      icon: "bg-rose-50 text-rose-600",
      accent: "text-rose-600",
    },
    slate: {
      icon: "bg-slate-100 text-slate-600",
      accent: "text-slate-600",
    },
  };

  // ----------------------------------------------------------
  // EXPORT PAYMENT DATA
  // ----------------------------------------------------------

  const exportPayments = () => {
    if (!periodPayments.length) return;

    const headers = [
      "Student Name",
      "Student ID",
      "Amount",
      "Payment Date",
      "Payment Method",
      "Note",
    ];

    const rows = periodPayments.map((payment) => [
      payment.studentName,
      payment.studentId,
      payment.amount,
      payment.paymentDate || "",
      formatPaymentMethod(payment.paymentMethod),
      payment.note,
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `student-collections-${period}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <div className="min-h-screen bg-slate-50/70 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px] space-y-6">

        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
              <Wallet size={16} />
              Institute Management
              <ChevronRight size={14} />
              Financial Management
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Financial Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Monitor institutional collections, expenses and financial activity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
              <CalendarDays size={16} className="text-slate-500" />

              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-700 outline-none"
              >
                <option value="this_month">This month</option>
                <option value="last_month">Last month</option>
                <option value="this_quarter">This quarter</option>
                <option value="this_year">This year</option>
                <option value="all_time">All time</option>
              </select>
            </div>

            <button
              type="button"
              onClick={refreshPayments}
              disabled={loading || !refreshPayments}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={exportPayments}
              disabled={!periodPayments.length}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download size={16} />
              Export Collections
            </button>
          </div>
        </div>

        {/* ERROR */}
        {paymentsError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Unable to load payment records. Please refresh or check your connection.
          </div>
        )}

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            const colors = colorClasses[card.color];

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {card.title}
                    </p>

                    <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                      {loading ? (
                        <span className="text-slate-300">Loading...</span>
                      ) : (
                        formatCurrency(card.value)
                      )}
                    </h2>

                    <p className="mt-1 text-xs text-slate-400">
                      {card.description}
                    </p>
                  </div>

                  <div className={`rounded-xl p-3 ${colors.icon}`}>
                    <Icon size={21} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* MAIN CHARTS */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

          {/* COLLECTIONS CHART */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">
                  Student Collections
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Recorded fee payments over time
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Collections
              </div>
            </div>

            {loading ? (
              <div className="flex h-64 items-center justify-center text-slate-400">
                <Loader2 className="animate-spin" size={24} />
              </div>
            ) : periodPayments.length > 0 ? (
              <div className="mt-8 flex h-56 items-end gap-3">
                {monthlySummary.map((item, index) => {
                  const height = Math.max(
                    (item.amount / maximumMonthlyAmount) * 100,
                    item.amount > 0 ? 4 : 0
                  );

                  return (
                    <div
                      key={`${item.label}-${index}`}
                      className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                    >
                      <span className="text-[10px] font-medium text-slate-500">
                        {item.amount > 0
                          ? formatCurrency(item.amount)
                          : ""}
                      </span>

                      <div className="flex h-full w-full items-end">
                        <div
                          className="w-full rounded-t-lg bg-emerald-500 transition-all"
                          style={{ height: `${height}%` }}
                          title={`${item.label}: ${formatCurrency(item.amount)}`}
                        />
                      </div>

                      <span className="text-[10px] text-slate-500">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={ChartNoAxesCombined}
                title="No collections yet"
                description="Payments recorded from student profiles will appear here."
              />
            )}
          </div>

          {/* FINANCIAL HEALTH */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="font-semibold text-slate-900">
              Financial Health
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Overview of institutional finances
            </p>

            <div className="mt-5 space-y-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <CircleAlert size={17} className="text-amber-500" />
                  Outstanding Collections
                </div>

                <p className="mt-2 text-2xl font-bold text-slate-900">
                  —
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Requires assigned student fees and adjustments
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                  <Users size={17} className="text-blue-500" />
                  Students With Outstanding Dues
                </div>

                <p className="mt-2 text-2xl font-bold text-slate-900">
                  —
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Not yet calculated from fee assignments
                </p>
              </div>

              <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center">
                <p className="text-xs leading-5 text-slate-500">
                  Collection rate and outstanding balances will be calculated
                  after fee assignments are connected.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* COLLECTION BREAKDOWN */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

          {/* PAYMENT METHOD BREAKDOWN */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">
                  Collection Breakdown
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Collections grouped by payment method
                </p>
              </div>

              <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
                <ArrowDownRight size={19} />
              </div>
            </div>

            {incomeBreakdown.length > 0 ? (
              <div className="mt-5 space-y-4">
                {incomeBreakdown.map((item) => {
                  const percentage =
                    financialData.income > 0
                      ? (item.amount / financialData.income) * 100
                      : 0;

                  return (
                    <div key={item.name}>
                      <div className="mb-1 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-slate-700">
                            {item.name}
                          </p>

                          <p className="text-xs text-slate-400">
                            {item.count} payment(s)
                          </p>
                        </div>

                        <p className="text-sm font-semibold text-slate-900">
                          {formatCurrency(item.amount)}
                        </p>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={TrendingUp}
                title="No collections recorded"
                description="Payment method breakdown will appear when payments are recorded."
              />
            )}
          </div>

          {/* EXPENSE BREAKDOWN */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-900">
                  Expense Breakdown
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Institutional spending by category
                </p>
              </div>

              <div className="rounded-xl bg-orange-50 p-2.5 text-orange-600">
                <ArrowUpRight size={19} />
              </div>
            </div>

            <EmptyState
              icon={TrendingDown}
              title="No expense records connected"
              description="Expenses will appear here after the expense management module is implemented."
            />
          </div>
        </div>

        {/* MANAGEMENT MODULES */}
        <div>
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-900">
              Financial Management
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Manage all financial operations of your institution.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {managementSections.map((section) => {
              const Icon = section.icon;
              const colors = colorClasses[section.color];

              return (
                <div
                  key={section.title}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className={`rounded-xl p-3 ${colors.icon}`}>
                      <Icon size={21} />
                    </div>

                    <ChevronRight
                      size={18}
                      className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-slate-600"
                    />
                  </div>

                  <h4 className="mt-4 font-semibold text-slate-900">
                    {section.title}
                  </h4>

                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    {section.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* RECENT TRANSACTIONS */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div>
              <h3 className="font-semibold text-slate-900">
                Recent Student Payments
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Payments recorded from student profiles
              </p>
            </div>

            <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              {periodPayments.length} payment(s)
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12 text-slate-400">
              <Loader2 className="animate-spin" size={24} />
            </div>
          ) : financialData.transactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Student</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Method</th>
                    <th className="px-5 py-3 font-medium">Note</th>
                    <th className="px-5 py-3 text-right font-medium">Amount</th>
                    <th className="px-5 py-3 text-center font-medium">Proof</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {financialData.transactions.slice(0, 20).map((payment) => {
                    const proofUrl =
                      typeof payment.proof === "string"
                        ? payment.proof
                        : payment.proof?.secure_url ||
                          payment.proof?.url ||
                          payment.proof?.imageUrl ||
                          null;

                    return (
                      <tr
                        key={payment.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-slate-800">
                            {payment.studentName}
                          </p>

                          <p className="mt-0.5 text-xs text-slate-400">
                            {payment.studentId || "No student ID"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {formatDate(payment.paymentDate)}
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                            {formatPaymentMethod(payment.paymentMethod)}
                          </span>
                        </td>

                        <td className="max-w-[200px] truncate px-5 py-4 text-sm text-slate-500">
                          {payment.note || "—"}
                        </td>

                        <td className="px-5 py-4 text-right text-sm font-bold text-emerald-700">
                          {formatCurrency(payment.amount)}
                        </td>

                        <td className="px-5 py-4 text-center">
                          {proofUrl ? (
                            <a
                              href={proofUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
                            >
                              View
                              <ExternalLink size={13} />
                            </a>
                          ) : (
                            <span className="text-xs text-slate-300">
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {financialData.transactions.length > 20 && (
                <div className="border-t border-slate-100 px-5 py-3 text-center text-xs text-slate-400">
                  Showing the latest 20 of {financialData.transactions.length} payments.
                  Export the collection report to view all payments in this period.
                </div>
              )}
            </div>
          ) : (
            <EmptyState
              icon={FileText}
              title="No payments found"
              description="Once a payment is recorded from a student's profile, it will appear here."
            />
          )}
        </div>

      </div>
    </div>
  );
};

export default InstituteBilling;
