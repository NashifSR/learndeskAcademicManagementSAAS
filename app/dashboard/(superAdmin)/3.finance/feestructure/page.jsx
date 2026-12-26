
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
      <div className="flex min-h-screen items-center justify-center bg-brand-bg">
        <Loader2 className="h-6 w-6 animate-spin text-brand-muted" />
        <span className="ml-2 text-xs text-brand-muted">
          Loading fee structures...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-brand-bg p-6">
        <div className="mx-auto max-w-5xl rounded-xl border border-red-200 bg-brand-card p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
            <AlertCircle size={18} />
            Could not load fee structures.
          </div>
          <p className="mt-2 text-xs text-brand-muted">
            {error?.message || "Please try again."}
          </p>
        </div>
      </div>
    );
  }

  const classList = Array.isArray(classes) ? classes : [];

  return (
    <div className="page-container mx-auto min-h-screen max-w-7xl space-y-6 bg-brand-bg">
      <div className="card page-header mb-0">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-dark text-white">
            <Wallet size={20} />
          </div>

          <div>
            <h1 className="page-title">
              Fee Structure
            </h1>
            <p className="page-description">
              View and manage the fees configured for each class.
            </p>
          </div>
        </div>
      </div>

      {classList.length === 0 ? (
        <div className="empty-state rounded-xl border border-dashed border-brand-border bg-brand-card p-12">
          <School size={32} className="mx-auto mb-3 text-brand-muted" />
          <h2 className="text-sm font-semibold text-foreground">
            No classes found
          </h2>
          <p className="mt-1 text-xs text-brand-muted">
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
                className="card overflow-hidden p-0"
              >
                <div className="card-header mb-0 flex-col items-start border-b border-brand-border p-5 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="section-title mb-0">
                        {data.title || "Untitled Class"}
                      </h2>
                      {data.code && (
                        <span className="badge badge-neutral rounded text-[10px]">
                          {data.code}
                        </span>
                      )}
                    </div>

                    <p className="page-description mt-1 text-xs">
                      {data.medium || "Medium not specified"}
                      {data.stream ? ` · ${data.stream}` : ""}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleEdit(asset)}
                    className="btn btn-secondary min-h-0 px-3 py-2 text-xs"
                  >
                    <Pencil size={14} />
                    Edit Class & Fees
                  </button>
                </div>

                {fees.length > 0 ? (
                  <div className="table-container rounded-none border-0">
                    <table className="table min-w-[600px]">
                      <thead>
                        <tr className="text-[10px] uppercase tracking-wide">
                          <th className="px-5 py-3">Fee Name</th>
                          <th className="px-5 py-3">Amount</th>
                          <th className="px-5 py-3">Frequency</th>
                          <th className="px-5 py-3">Requirement</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-brand-border">
                        {fees.map((fee, index) => (
                          <tr key={`${fee.name}-${index}`}>
                            <td className="px-5 py-3 text-xs font-medium text-foreground">
                              {FEE_LABELS[fee.name] || fee.name || "Unnamed Fee"}
                            </td>

                            <td className="px-5 py-3 text-xs font-semibold tabular-nums text-brand-dark">
                              {formatAmount(fee.amount)}
                            </td>

                            <td className="px-5 py-3 text-xs text-brand-muted">
                              {FREQUENCY_LABELS[fee.frequency] ||
                                fee.frequency ||
                                "Not specified"}
                            </td>

                            <td className="px-5 py-3">
                              <span
                                className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                                  fee.mandatory
                                    ? "bg-brand-primary/10 text-brand-primary"
                                    : "bg-brand-bg text-brand-muted"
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
                  <div className="flex items-center gap-2 p-5 text-xs text-brand-muted">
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
