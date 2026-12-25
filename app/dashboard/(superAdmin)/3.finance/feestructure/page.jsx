
"use client";

import React from "react";
import { useRouter } from "next/navigation";
import useAssets from "@/API/useAssets";
import {
  School,
  Pencil,
  Loader2,
  AlertCircle,
  Wallet,
  Receipt,
} from "lucide-react";

const EDIT_BASE_PATH =
  "/dashboard/1.academymanagement/classmanager/editClass";

const FEE_LABELS = {
  admission: "Admission Fee",
  tuition: "Tuition Fee",
  examination: "Examination Fee",
  registration: "Registration Fee",
  session: "Session Fee",
  development: "Development Fee",
  other: "Other",
};

const FREQUENCY_LABELS = {
  one_time: "One-time",
  monthly: "Monthly",
  quarterly: "Quarterly",
  half_yearly: "Half-yearly",
  yearly: "Yearly",
};

const getClassData = (asset) => {
  if (asset?.data && typeof asset.data === "object") {
    return asset.data;
  }

  return asset || {};
};

const formatAmount = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const FeeStrucutre = () => {
  const router = useRouter();

  const {
    assets: classes,
    loading,
    error,
  } = useAssets({
    type: "class",
  });

  const handleEdit = (asset) => {
    const id = asset?.id || asset?._id;

    if (!id) return;

    router.push(`${EDIT_BASE_PATH}/${encodeURIComponent(id)}`);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <Loader2 className="h-6 w-6 animate-spin text-zinc-500" />
        <span className="ml-2 text-xs text-zinc-500">
          Loading fee structures...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-50 p-6">
        <div className="mx-auto max-w-5xl rounded-xl border border-red-200 bg-white p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
            <AlertCircle size={18} />
            Could not load fee structures.
          </div>
          <p className="mt-2 text-xs text-zinc-500">
            {error?.message || "Please try again."}
          </p>
        </div>
      </div>
    );
  }

  const classList = Array.isArray(classes) ? classes : [];

  return (
    <div className="mx-auto min-h-screen max-w-7xl space-y-6 bg-zinc-50 p-6">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 text-white">
            <Wallet size={20} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
              Fee Structure
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500">
              View and manage the fees configured for each class.
            </p>
          </div>
        </div>
      </div>

      {classList.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <School size={32} className="mx-auto mb-3 text-zinc-400" />
          <h2 className="text-sm font-semibold text-zinc-800">
            No classes found
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Create a class and configure its fee structure first.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {classList.map((asset) => {
            const data = getClassData(asset);
            const fees = Array.isArray(data.fees) ? data.fees : [];
            const id = asset.id || asset._id;

            return (
              <section
                key={id}
                className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm"
              >
                <div className="flex flex-col gap-3 border-b border-zinc-200 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-zinc-950">
                        {data.title || "Untitled Class"}
                      </h2>
                      {data.code && (
                        <span className="rounded bg-zinc-100 px-2 py-1 text-[10px] font-semibold text-zinc-600">
                          {data.code}
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-zinc-500">
                      {data.medium || "Medium not specified"}
                      {data.stream ? ` · ${data.stream}` : ""}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleEdit(asset)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-700 transition hover:border-zinc-400 hover:bg-zinc-50"
                  >
                    <Pencil size={14} />
                    Edit Class & Fees
                  </button>
                </div>

                {fees.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] text-left">
                      <thead className="bg-zinc-50">
                        <tr className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">
                          <th className="px-5 py-3">Fee Name</th>
                          <th className="px-5 py-3">Amount</th>
                          <th className="px-5 py-3">Frequency</th>
                          <th className="px-5 py-3">Requirement</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-zinc-100">
                        {fees.map((fee, index) => (
                          <tr key={`${fee.name}-${index}`}>
                            <td className="px-5 py-3 text-xs font-medium text-zinc-800">
                              {FEE_LABELS[fee.name] || fee.name || "Unnamed Fee"}
                            </td>

                            <td className="px-5 py-3 text-xs font-semibold tabular-nums text-zinc-900">
                              {formatAmount(fee.amount)}
                            </td>

                            <td className="px-5 py-3 text-xs text-zinc-600">
                              {FREQUENCY_LABELS[fee.frequency] ||
                                fee.frequency ||
                                "Not specified"}
                            </td>

                            <td className="px-5 py-3">
                              <span
                                className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                                  fee.mandatory
                                    ? "bg-blue-50 text-blue-700"
                                    : "bg-zinc-100 text-zinc-600"
                                }`}
                              >
                                {fee.mandatory ? "Mandatory" : "Optional"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-5 text-xs text-zinc-500">
                    <Receipt size={16} />
                    No fee structure configured.
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FeeStrucutre;
