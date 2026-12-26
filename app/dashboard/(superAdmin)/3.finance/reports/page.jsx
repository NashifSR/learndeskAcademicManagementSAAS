
"use client";

import React, { useMemo, useState } from "react";
import useAssets from "@/API/useAssets";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Download,
  Search,
  RefreshCw,
  FileSpreadsheet,
  BarChart3,
  Receipt,
  Banknote,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  AlertCircle,
} from "lucide-react";

/* -------------------- Helpers -------------------- */

const getData = (item) => item?.data || item || {};

const getAmount = (item) => {
  const data = getData(item);
  return Number(data.amount || 0);
};

const getDate = (item) => {
  const data = getData(item);
  return data.paymentDate || data.date || item?.createdAt || "";
};

const formatCurrency = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;

const parseDate = (value) => {
  if (!value) return null;

  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(value))
    ? new Date(`${value}T00:00:00`)
    : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (value) => {
  const date = parseDate(value);

  return date
    ? date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";
};

const getMonthKey = (value) => {
  const date = parseDate(value);
  if (!date) return null;

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}`;
};

const downloadCSV = (filename, rows) => {
  if (!rows.length) return;

  const escapeCSV = (value) => {
    const text = String(value ?? "");
    return `"${text.replace(/"/g, '""')}"`;
  };

  const headers = Object.keys(rows[0]);

  const csv = [
    headers.map(escapeCSV).join(","),
    ...rows.map((row) =>
      headers.map((header) => escapeCSV(row[header])).join(",")
    ),
  ].join("\r\n");

  // UTF-8 BOM helps Excel display Bangla text correctly.
  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
};

const getRecentMonths = (count = 6) => {
  const months = [];
  const now = new Date();

  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);

    months.push({
      key: `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`,
      label: date.toLocaleDateString("en-GB", {
        month: "short",
        year: "2-digit",
      }),
    });
  }

  return months;
};

/* -------------------- Main Component -------------------- */

const Reports = () => {
  const {
    assets: feePayments = [],
    loading: feeLoading,
    error: feeError,
  } = useAssets({
    type: "fee_payments",
    requireAuth: true,
  });

  const {
    assets: otherRevenue = [],
    loading: revenueLoading,
    error: revenueError,
  } = useAssets({
    type: "revenue_collection",
    requireAuth: true,
  });

  const {
    assets: billPayments = [],
    loading: expenseLoading,
    error: expenseError,
  } = useAssets({
    type: "bill_payment",
    requireAuth: true,
    sort: { createdAt: -1 },
  });

  const [activeTab, setActiveTab] = useState("overview");
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("all");

  const loading = feeLoading || revenueLoading || expenseLoading;
  const hasError = feeError || revenueError || expenseError;

  /* -------------------- Normalize Revenue -------------------- */

  const revenueRecords = useMemo(() => {
    const studentFees = feePayments.map((item) => {
      const data = getData(item);

      return {
        id: item.id || item._id,
        type: "Student Fees",
        source: data.studentName || data.student || "Student",
        category: "Student Fees",
        description: data.note || data.description || "Student fee payment",
        amount: getAmount(item),
        date: getDate(item),
        method: data.paymentMethod || data.method || "—",
        transactionId: data.transactionId || "",
      };
    });

    const otherIncome = otherRevenue.map((item) => {
      const data = getData(item);

      return {
        id: item.id || item._id,
        type: "Other Income",
        source: data.receivedFrom || "Other",
        category: data.category || "Other Income",
        description: data.description || "",
        amount: getAmount(item),
        date: getDate(item),
        method: data.method || data.paymentMethod || "—",
        transactionId: data.transactionId || "",
      };
    });

    return [...studentFees, ...otherIncome].filter(
      (item) => item.amount >= 0
    );
  }, [feePayments, otherRevenue]);

  /* -------------------- Normalize Expenses -------------------- */

  const expenseRecords = useMemo(() => {
    return billPayments.map((item) => {
      const data = getData(item);

      return {
        id: item.id || item._id,
        type: "Expense",
        source: data.recipient || data.payee || "—",
        category: data.category || "Other",
        description: data.description || "",
        amount: getAmount(item),
        date: getDate(item),
        method: data.method || data.paymentMethod || "—",
        transactionId: data.transactionId || "",
      };
    }).filter((item) => item.amount >= 0);
  }, [billPayments]);

  /* -------------------- Totals -------------------- */

  const totalRevenue = revenueRecords.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const totalExpenses = expenseRecords.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const netBalance = totalRevenue - totalExpenses;

  const currentMonth = getMonthKey(new Date());

  const monthlyRevenue = revenueRecords
    .filter((item) => getMonthKey(item.date) === currentMonth)
    .reduce((sum, item) => sum + item.amount, 0);

  const monthlyExpenses = expenseRecords
    .filter((item) => getMonthKey(item.date) === currentMonth)
    .reduce((sum, item) => sum + item.amount, 0);

  /* -------------------- Monthly Chart Data -------------------- */

  const monthlyData = useMemo(() => {
    return getRecentMonths(6).map((month) => {
      const revenue = revenueRecords
        .filter((item) => getMonthKey(item.date) === month.key)
        .reduce((sum, item) => sum + item.amount, 0);

      const expenses = expenseRecords
        .filter((item) => getMonthKey(item.date) === month.key)
        .reduce((sum, item) => sum + item.amount, 0);

      return {
        ...month,
        revenue,
        expenses,
      };
    });
  }, [revenueRecords, expenseRecords]);

  /* -------------------- Category Breakdown -------------------- */

  const expenseCategories = useMemo(() => {
    const totals = {};

    expenseRecords.forEach((item) => {
      totals[item.category] =
        (totals[item.category] || 0) + item.amount;
    });

    return Object.entries(totals).sort((a, b) => b[1] - a[1]);
  }, [expenseRecords]);

  const paymentMethods = useMemo(() => {
    const totals = {};

    [...revenueRecords, ...expenseRecords].forEach((item) => {
      const method = item.method || "Other";
      totals[method] = (totals[method] || 0) + item.amount;
    });

    return Object.entries(totals).sort((a, b) => b[1] - a[1]);
  }, [revenueRecords, expenseRecords]);

  /* -------------------- Period Filter -------------------- */

  const allRecords = useMemo(() => {
    return [
      ...revenueRecords.map((item) => ({
        ...item,
        direction: "Income",
      })),
      ...expenseRecords.map((item) => ({
        ...item,
        direction: "Expense",
      })),
    ].sort((a, b) => {
      return (
        (parseDate(b.date)?.getTime() || 0) -
        (parseDate(a.date)?.getTime() || 0)
      );
    });
  }, [revenueRecords, expenseRecords]);

  const filteredRecords = useMemo(() => {
    const query = search.toLowerCase().trim();

    return allRecords.filter((item) => {
      const matchesSearch =
        !query ||
        item.source.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.transactionId.toLowerCase().includes(query);

      const matchesPeriod =
        period === "all" || getMonthKey(item.date) === period;

      return matchesSearch && matchesPeriod;
    });
  }, [allRecords, search, period]);

  /* -------------------- Export Data -------------------- */

  const exportRecords = (records, filename) => {
    const rows = records.map((item) => ({
      Date: formatDate(item.date),
      Type: item.type,
      Name: item.source,
      Category: item.category,
      Description: item.description,
      "Payment Method": item.method,
      "Transaction ID": item.transactionId,
      Amount: item.amount,
    }));

    downloadCSV(filename, rows);
  };

  const exportSummary = () => {
    const rows = [
      {
        Report: "Total Revenue",
        Amount: totalRevenue,
      },
      {
        Report: "Total Expenses",
        Amount: totalExpenses,
      },
      {
        Report: "Net Balance",
        Amount: netBalance,
      },
      {
        Report: "Revenue This Month",
        Amount: monthlyRevenue,
      },
      {
        Report: "Expenses This Month",
        Amount: monthlyExpenses,
      },
      ...expenseCategories.map(([category, amount]) => ({
        Report: `Expense: ${category}`,
        Amount: amount,
      })),
    ];

    downloadCSV("learndesk-financial-summary.csv", rows);
  };

  /* -------------------- UI -------------------- */

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-brand-dark">
            Financial Reports
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            Financial performance and reporting centre.
          </p>
        </div>

        <button
          onClick={exportSummary}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-dark px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-dark-hover disabled:opacity-50"
        >
          <Download size={17} />
          Export Summary
        </button>
      </div>

      {/* Errors */}

      {hasError && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          Some financial data could not be loaded. Check the relevant records.
        </div>
      )}

      {/* Loading */}

      {loading && (
        <div className="flex items-center gap-2 rounded-lg bg-brand-primary/10 p-3 text-sm text-brand-primary">
          <Loader2 size={17} className="animate-spin" />
          Loading financial data...
        </div>
      )}

      {/* Tabs */}

      <div className="flex gap-2 overflow-x-auto border-b border-brand-border">
        {[
          { id: "overview", label: "Overview", icon: BarChart3 },
          { id: "revenue", label: "Revenue", icon: TrendingUp },
          { id: "expenses", label: "Expenses", icon: TrendingDown },
          { id: "transactions", label: "Transactions", icon: Receipt },
          { id: "exports", label: "Exports", icon: FileSpreadsheet },
        ].map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${
                activeTab === tab.id
                  ? "border-brand-primary text-brand-primary"
                  : "border-transparent text-brand-muted hover:text-brand-dark"
              }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Overview */}

      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              title="Total Revenue"
              value={formatCurrency(totalRevenue)}
              subtitle={`${revenueRecords.length} income records`}
              icon={TrendingUp}
              color="green"
            />

            <SummaryCard
              title="Total Expenses"
              value={formatCurrency(totalExpenses)}
              subtitle={`${expenseRecords.length} expense records`}
              icon={TrendingDown}
              color="red"
            />

            <SummaryCard
              title="Net Balance"
              value={formatCurrency(netBalance)}
              subtitle="Revenue minus expenses"
              icon={PiggyBank}
              color="blue"
            />

            <SummaryCard
              title="This Month"
              value={formatCurrency(monthlyRevenue - monthlyExpenses)}
              subtitle={`Revenue ${formatCurrency(monthlyRevenue)} · Expenses ${formatCurrency(monthlyExpenses)}`}
              icon={CalendarDays}
              color="purple"
            />
          </div>

          <section className="card">
            <div className="mb-5">
              <h2 className="section-title mb-0">
                Revenue vs Expenses
              </h2>
              <p className="page-description mt-1 text-xs">
                Monthly financial comparison · Last 6 months
              </p>
            </div>

            <MonthlyChart data={monthlyData} />
          </section>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <BreakdownCard
              title="Expenses by Category"
              data={expenseCategories}
              total={totalExpenses}
              emptyMessage="No expense records available."
            />

            <BreakdownCard
              title="Payment Methods"
              data={paymentMethods}
              total={totalRevenue + totalExpenses}
              emptyMessage="No payment records available."
            />
          </div>
        </div>
      )}

      {/* Revenue */}

      {activeTab === "revenue" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SummaryCard
              title="Total Revenue"
              value={formatCurrency(totalRevenue)}
              subtitle="All recorded income"
              icon={Wallet}
              color="green"
            />

            <SummaryCard
              title="Student Fee Payments"
              value={formatCurrency(
                revenueRecords
                  .filter((item) => item.type === "Student Fees")
                  .reduce((sum, item) => sum + item.amount, 0)
              )}
              subtitle="Recorded student payments"
              icon={Banknote}
              color="blue"
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={() =>
                exportRecords(revenueRecords, "learndesk-revenue.csv")
              }
              disabled={!revenueRecords.length}
              className="inline-flex items-center gap-2 rounded-lg border border-brand-border px-4 py-2 text-sm font-medium hover:bg-brand-bg disabled:opacity-50"
            >
              <Download size={16} />
              Export Revenue
            </button>
          </div>

          <RecordTable records={revenueRecords} />
        </div>
      )}

      {/* Expenses */}

      {activeTab === "expenses" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SummaryCard
              title="Total Expenses"
              value={formatCurrency(totalExpenses)}
              subtitle="All recorded outgoing payments"
              icon={TrendingDown}
              color="red"
            />

            <SummaryCard
              title="Salary Payments"
              value={formatCurrency(
                expenseRecords
                  .filter(
                    (item) => item.category.toLowerCase() === "salary"
                  )
                  .reduce((sum, item) => sum + item.amount, 0)
              )}
              subtitle="Payments categorized as Salary"
              icon={Banknote}
              color="purple"
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={() =>
                exportRecords(expenseRecords, "learndesk-expenses.csv")
              }
              disabled={!expenseRecords.length}
              className="inline-flex items-center gap-2 rounded-lg border border-brand-border px-4 py-2 text-sm font-medium hover:bg-brand-bg disabled:opacity-50"
            >
              <Download size={16} />
              Export Expenses
            </button>
          </div>

          <BreakdownCard
            title="Expense Categories"
            data={expenseCategories}
            total={totalExpenses}
            emptyMessage="No expense records available."
          />

          <RecordTable records={expenseRecords} />
        </div>
      )}

      {/* Transactions */}

      {activeTab === "transactions" && (
        <section className="space-y-4 rounded-xl border border-brand-border bg-brand-card p-5">
          <div>
            <h2 className="font-semibold text-brand-dark">
              All Transactions
            </h2>
            <p className="mt-1 text-sm text-brand-muted">
              Combined income and expense history.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search transactions..."
                className="w-full rounded-lg border border-brand-border py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-primary"
              />
            </div>

            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="rounded-lg border border-brand-border px-3 py-2.5 text-sm outline-none focus:border-brand-primary"
            >
              <option value="all">All Months</option>
              {getRecentMonths(12).reverse().map((month) => (
                <option key={month.key} value={month.key}>
                  {month.label}
                </option>
              ))}
            </select>
          </div>

          <RecordTable records={filteredRecords} showDirection />

          <div className="flex justify-end">
            <button
              onClick={() =>
                exportRecords(filteredRecords, "learndesk-transactions.csv")
              }
              disabled={!filteredRecords.length}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-dark px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark-hover disabled:opacity-50"
            >
              <Download size={16} />
              Export Filtered Transactions
            </button>
          </div>
        </section>
      )}

      {/* Exports */}

      {activeTab === "exports" && (
        <section className="space-y-4">
          <div>
            <h2 className="font-semibold text-brand-dark">
              Download Financial Reports
            </h2>
            <p className="mt-1 text-sm text-brand-muted">
              Export your financial data for accounting and record keeping.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <ExportCard
              title="Financial Summary"
              description="Revenue, expenses, net balance and category totals."
              onClick={exportSummary}
              disabled={loading}
            />

            <ExportCard
              title="Revenue Report"
              description="Student fee payments and other income records."
              onClick={() =>
                exportRecords(revenueRecords, "learndesk-revenue.csv")
              }
              disabled={!revenueRecords.length}
            />

            <ExportCard
              title="Expense Report"
              description="All recorded outgoing payments and categories."
              onClick={() =>
                exportRecords(expenseRecords, "learndesk-expenses.csv")
              }
              disabled={!expenseRecords.length}
            />

            <ExportCard
              title="Complete Transaction History"
              description="Combined income and expense transaction history."
              onClick={() =>
                exportRecords(allRecords, "learndesk-all-transactions.csv")
              }
              disabled={!allRecords.length}
            />
          </div>

          <p className="text-xs text-brand-muted">
            Exports are CSV files compatible with Microsoft Excel and
            Google Sheets.
          </p>
        </section>
      )}
    </div>
  );
};

/* -------------------- Summary Card -------------------- */

const SummaryCard = ({ title, value, subtitle, icon: Icon, color }) => {
  const colors = {
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
    blue: "bg-brand-primary/10 text-brand-primary",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="rounded-xl border border-brand-border bg-brand-card p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-brand-muted">{title}</p>
        <div className={`rounded-lg p-2 ${colors[color]}`}>
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold text-brand-dark">{value}</p>
      <p className="mt-1 text-xs text-brand-muted">{subtitle}</p>
    </div>
  );
};

/* -------------------- Monthly Chart -------------------- */

const MonthlyChart = ({ data }) => {
  const maxValue = Math.max(
    1,
    ...data.flatMap((item) => [item.revenue, item.expenses])
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-4 text-xs text-brand-muted">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-green-500" />
          Revenue
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-red-400" />
          Expenses
        </span>
      </div>

      <div className="flex h-64 items-end gap-3 border-b border-brand-border pb-2 sm:gap-6">
        {data.map((item) => (
          <div
            key={item.key}
            className="flex h-full min-w-0 flex-1 flex-col justify-end"
          >
            <div className="flex h-full items-end justify-center gap-1">
              <div
                title={`Revenue: ${formatCurrency(item.revenue)}`}
                className="w-1/2 max-w-8 rounded-t bg-green-500 transition-all"
                style={{
                  height: `${Math.max(
                    item.revenue > 0 ? 2 : 0,
                    (item.revenue / maxValue) * 100
                  )}%`,
                }}
              />

              <div
                title={`Expenses: ${formatCurrency(item.expenses)}`}
                className="w-1/2 max-w-8 rounded-t bg-red-400 transition-all"
                style={{
                  height: `${Math.max(
                    item.expenses > 0 ? 2 : 0,
                    (item.expenses / maxValue) * 100
                  )}%`,
                }}
              />
            </div>

            <p className="mt-2 truncate text-center text-xs text-brand-muted">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {data.map((item) => (
          <div key={item.key} className="rounded-lg bg-brand-bg p-3">
            <p className="text-xs text-brand-muted">{item.label}</p>
            <p className="mt-1 text-sm font-semibold text-green-700">
              {formatCurrency(item.revenue)}
            </p>
            <p className="text-xs text-red-500">
              - {formatCurrency(item.expenses)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------- Breakdown -------------------- */

const BreakdownCard = ({
  title,
  data,
  total,
  emptyMessage,
}) => {
  return (
    <section className="rounded-xl border border-brand-border bg-brand-card p-5">
      <h2 className="mb-4 font-semibold text-brand-dark">{title}</h2>

      {data.length === 0 ? (
        <p className="py-8 text-center text-sm text-brand-muted">
          {emptyMessage}
        </p>
      ) : (
        <div className="space-y-4">
          {data.map(([label, amount]) => {
            const percentage = total > 0 ? (amount / total) * 100 : 0;

            return (
              <div key={label}>
                <div className="mb-1 flex justify-between gap-3 text-sm">
                  <span className="text-brand-muted">{label}</span>
                  <span className="font-medium text-brand-dark">
                    {formatCurrency(amount)}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-brand-bg">
                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <p className="mt-1 text-right text-xs text-brand-muted">
                  {percentage.toFixed(1)}%
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

/* -------------------- Transaction Table -------------------- */

const RecordTable = ({ records, showDirection = false }) => {
  return (
    <div className="overflow-hidden rounded-xl border border-brand-border bg-brand-card">
      {records.length === 0 ? (
        <div className="p-10 text-center text-sm text-brand-muted">
          No records available.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-bg text-xs uppercase text-brand-muted">
              <tr>
                <th className="whitespace-nowrap px-5 py-3 font-medium">
                  Date
                </th>
                {showDirection && (
                  <th className="px-5 py-3 font-medium">Type</th>
                )}
                <th className="px-5 py-3 font-medium">Name / Source</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Description</th>
                <th className="px-5 py-3 font-medium">Method</th>
                <th className="whitespace-nowrap px-5 py-3 text-right font-medium">
                  Amount
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-brand-border">
              {records.map((item, index) => (
                <tr
                  key={item.id || `${item.type}-${index}`}
                  className="hover:bg-brand-bg"
                >
                  <td className="whitespace-nowrap px-5 py-4 text-brand-muted">
                    {formatDate(item.date)}
                  </td>

                  {showDirection && (
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          item.direction === "Income"
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {item.direction}
                      </span>
                    </td>
                  )}

                  <td className="whitespace-nowrap px-5 py-4 font-medium text-brand-dark">
                    {item.source}
                  </td>

                  <td className="px-5 py-4 text-brand-muted">
                    {item.category}
                  </td>

                  <td className="max-w-xs truncate px-5 py-4 text-brand-muted">
                    {item.description || "—"}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-brand-muted">
                    {item.method}
                  </td>

                  <td
                    className={`whitespace-nowrap px-5 py-4 text-right font-semibold ${
                      item.direction === "Income"
                        ? "text-green-700"
                        : item.direction === "Expense"
                        ? "text-red-600"
                        : "text-brand-dark"
                    }`}
                  >
                    {item.direction === "Expense" ? "−" : ""}
                    {formatCurrency(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

/* -------------------- Export Card -------------------- */

const ExportCard = ({ title, description, onClick, disabled }) => (
  <div className="flex items-start justify-between gap-4 rounded-xl border border-brand-border bg-brand-card p-5">
    <div className="flex gap-3">
      <div className="rounded-lg bg-green-50 p-3 text-green-700">
        <FileSpreadsheet size={22} />
      </div>

      <div>
        <h3 className="font-semibold text-brand-dark">{title}</h3>
        <p className="mt-1 text-sm text-brand-muted">{description}</p>
        <p className="mt-2 text-xs text-brand-muted">CSV · Excel compatible</p>
      </div>
    </div>

    <button
      onClick={onClick}
      disabled={disabled}
      title="Download report"
      className="shrink-0 rounded-lg border border-brand-border p-2 text-brand-muted hover:bg-brand-bg disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Download size={18} />
    </button>
  </div>
);

export default Reports;
