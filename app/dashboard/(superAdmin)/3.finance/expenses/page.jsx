
"use client";

import React, { useMemo, useState } from "react";
import useAssets from "@/API/useAssets";
import {
  Wallet,
  TrendingDown,
  CalendarDays,
  Receipt,
  Search,
  RefreshCw,
  AlertCircle,
  Loader2,
  Banknote,
  Building2,
  Filter,
} from "lucide-react";

const formatCurrency = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;

const getData = (item) => item?.data || item || {};

const getAmount = (item) => {
  const data = getData(item);
  return Number(data.amount || 0);
};

const getDate = (item) => {
  const data = getData(item);
  return data.paymentDate || item?.createdAt || "";
};

const Expenses = () => {
  const {
    assets: bills = [],
    loading,
    error,
    refresh,
  } = useAssets({
    type: "bill_payment",
    requireAuth: true,
    sort: { createdAt: -1 },
  });

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("all");

  const records = useMemo(() => {
    return bills.map((item) => {
      const data = getData(item);

      return {
        id: item.id || item._id,
        recipient: data.recipient || data.payee || "—",
        category: data.category || "Other",
        description: data.description || "",
        amount: getAmount(item),
        date: getDate(item),
        method: data.method || data.paymentMethod || "—",
        transactionId: data.transactionId || "",
      };
    });
  }, [bills]);

  const categories = useMemo(
    () => [...new Set(records.map((item) => item.category))].sort(),
    [records]
  );

  const months = useMemo(() => {
    return [
      ...new Set(
        records
          .filter((item) => item.date)
          .map((item) => String(item.date).slice(0, 7))
      ),
    ].sort((a, b) => b.localeCompare(a));
  }, [records]);

  const filteredRecords = useMemo(() => {
    const query = search.toLowerCase().trim();

    return records.filter((item) => {
      const matchesSearch =
        !query ||
        item.recipient.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.transactionId.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;

      const matchesMonth =
        monthFilter === "all" ||
        String(item.date).slice(0, 7) === monthFilter;

      return matchesSearch && matchesCategory && matchesMonth;
    });
  }, [records, search, categoryFilter, monthFilter]);

  const currentMonth = new Date().toISOString().slice(0, 7);

  const totalExpenses = records.reduce(
    (total, item) => total + item.amount,
    0
  );

  const monthlyExpenses = records
    .filter((item) => String(item.date).slice(0, 7) === currentMonth)
    .reduce((total, item) => total + item.amount, 0);

  const payrollExpenses = records
    .filter((item) => item.category.toLowerCase() === "salary")
    .reduce((total, item) => total + item.amount, 0);

  const operatingExpenses = totalExpenses - payrollExpenses;

  const categoryTotals = useMemo(() => {
    const totals = {};

    records.forEach((item) => {
      totals[item.category] =
        (totals[item.category] || 0) + item.amount;
    });

    return Object.entries(totals).sort((a, b) => b[1] - a[1]);
  }, [records]);

  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "—";

    return parsed.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Expenses
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Financial overview of all recorded outgoing payments.
          </p>
        </div>

        <button
          onClick={refresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          Failed to load expense records.
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Expenses"
          value={formatCurrency(totalExpenses)}
          subtitle={`${records.length} recorded payments`}
          icon={Wallet}
        />

        <SummaryCard
          title="This Month"
          value={formatCurrency(monthlyExpenses)}
          subtitle="Payments recorded this month"
          icon={CalendarDays}
        />

        <SummaryCard
          title="Operating Expenses"
          value={formatCurrency(operatingExpenses)}
          subtitle="Excluding salary payments"
          icon={Building2}
        />

        <SummaryCard
          title="Salary Expenses"
          value={formatCurrency(payrollExpenses)}
          subtitle="Payments categorized as Salary"
          icon={Banknote}
        />
      </div>

      {/* Category breakdown */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex items-center gap-2">
          <TrendingDown size={19} className="text-gray-500" />
          <h2 className="font-semibold text-gray-900">
            Expense Breakdown
          </h2>
        </div>

        {loading ? (
          <Loading />
        ) : categoryTotals.length === 0 ? (
          <EmptyState message="No expense records available yet." />
        ) : (
          <div className="space-y-4">
            {categoryTotals.map(([category, amount]) => {
              const percentage =
                totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;

              return (
                <div key={category}>
                  <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-gray-700">
                      {category}
                    </span>
                    <span className="font-semibold text-gray-900">
                      {formatCurrency(amount)}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <p className="mt-1 text-xs text-gray-400">
                    {percentage.toFixed(1)}% of total expenses
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Expense history */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-5">
          <div className="mb-4 flex items-center gap-2">
            <Receipt size={19} className="text-gray-500" />
            <h2 className="font-semibold text-gray-900">
              Expense History
            </h2>
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
              {filteredRecords.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative md:col-span-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search expenses..."
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All Months</option>
              {months.map((month) => (
                <option key={month} value={month}>
                  {new Date(`${month}-01T00:00:00`).toLocaleDateString(
                    "en-GB",
                    { month: "long", year: "numeric" }
                  )}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <Loading />
        ) : filteredRecords.length === 0 ? (
          <EmptyState message="No matching expenses found." />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Recipient</th>
                    <th className="px-5 py-3 font-medium">Category</th>
                    <th className="px-5 py-3 font-medium">Description</th>
                    <th className="px-5 py-3 font-medium">Method</th>
                    <th className="px-5 py-3 text-right font-medium">
                      Amount
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredRecords.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                        {formatDate(item.date)}
                      </td>
                      <td className="px-5 py-4 font-medium text-gray-900">
                        {item.recipient}
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-700">
                          {item.category}
                        </span>
                      </td>
                      <td className="max-w-xs truncate px-5 py-4 text-gray-500">
                        {item.description || "—"}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {item.method}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-gray-900">
                        {formatCurrency(item.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-gray-100 md:hidden">
              {filteredRecords.map((item) => (
                <div key={item.id} className="space-y-2 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-gray-900">
                        {item.recipient}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatDate(item.date)} · {item.category}
                      </p>
                    </div>
                    <p className="whitespace-nowrap font-semibold text-gray-900">
                      {formatCurrency(item.amount)}
                    </p>
                  </div>

                  {item.description && (
                    <p className="text-sm text-gray-600">
                      {item.description}
                    </p>
                  )}

                  <p className="text-xs text-gray-400">
                    {item.method}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-5 py-3 text-sm">
          <span className="text-gray-500">Filtered total</span>
          <span className="font-bold text-gray-900">
            {formatCurrency(
              filteredRecords.reduce((sum, item) => sum + item.amount, 0)
            )}
          </span>
        </div>
      </section>

      <p className="text-xs text-gray-400">
        This report includes recorded payments from Pay Bills. It does not
        represent unpaid expenses or outstanding salary obligations.
      </p>
    </div>
  );
};

const SummaryCard = ({ title, value, subtitle, icon: Icon }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-5">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <div className="rounded-lg bg-gray-100 p-2">
        <Icon size={19} className="text-gray-600" />
      </div>
    </div>
    <p className="mt-3 text-2xl font-bold text-gray-900">{value}</p>
    <p className="mt-1 text-xs text-gray-400">{subtitle}</p>
  </div>
);

const Loading = () => (
  <div className="flex items-center justify-center gap-2 p-10 text-sm text-gray-500">
    <Loader2 size={18} className="animate-spin" />
    Loading expenses...
  </div>
);

const EmptyState = ({ message }) => (
  <div className="flex flex-col items-center justify-center gap-2 p-10 text-center">
    <Filter size={24} className="text-gray-300" />
    <p className="text-sm text-gray-500">{message}</p>
  </div>
);

export default Expenses;
