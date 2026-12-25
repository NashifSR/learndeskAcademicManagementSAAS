
"use client";

import React, { useContext, useMemo } from "react";
import { useRouter } from "next/navigation";

import useAssets from "@/API/useAssets";
import { AuthContext } from "@/Auth/context/AuthContext";

import {
  School,
  Plus,
  Pencil,
  Loader2,
  AlertCircle,
  Wallet,
} from "lucide-react";

const DRAFT_STORAGE_KEY = "leandesk:create_class_profile";

const EDIT_BASE_PATH =
  "/dashboard/1.academymanagement/classmanager/editClass";

const FEE_LABELS = {
  admission: "Admission",
  tuition: "Tuition",
  examination: "Examination",
  registration: "Registration",
  session: "Session",
  development: "Development",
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
  if (
    asset?.data &&
    typeof asset.data === "object" &&
    !Array.isArray(asset.data)
  ) {
    return asset.data;
  }

  return asset || {};
};

const formatAmount = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const ClassManager = () => {
  const router = useRouter();
  const { user } = useContext(AuthContext) || {};

  const { assets: profileAssets } = useAssets({
    type: "business_profile",
  });

  const {
    assets: classAssets,
    loading: classLoading,
    error: classError,
  } = useAssets({
    type: "class",
  });

  const instituteProfile = useMemo(() => {
    if (!Array.isArray(profileAssets) || profileAssets.length === 0) {
      return null;
    }

    const userId = user?.id || user?._id || user?.uid;
    const tenantId = user?.tenantId || user?.orgId || user?.instituteId;

    const mine = profileAssets.filter((asset) => {
      const owner =
        asset?.userId ||
        asset?.ownerId ||
        asset?.createdBy ||
        asset?.data?.userId ||
        asset?.data?.ownerId;

      const tenant =
        asset?.tenantId ||
        asset?.orgId ||
        asset?.instituteId ||
        asset?.data?.tenantId ||
        asset?.data?.orgId;

      if (tenantId && tenant) {
        return String(tenant) === String(tenantId);
      }

      if (userId && owner) {
        return String(owner) === String(userId);
      }

      return false;
    });

    if (mine.length > 0) return mine[0];

    const hasOwnershipMeta = profileAssets.some(
      (asset) =>
        asset?.userId ||
        asset?.ownerId ||
        asset?.createdBy ||
        asset?.tenantId ||
        asset?.orgId ||
        asset?.instituteId,
    );

    return hasOwnershipMeta ? null : profileAssets[0];
  }, [profileAssets, user]);

  const classes = useMemo(
    () => (Array.isArray(classAssets) ? classAssets : []),
    [classAssets],
  );

  const handleCreateClass = () => {
    if (typeof window !== "undefined") {
      const payload = instituteProfile
        ? {
            id: instituteProfile.id || instituteProfile._id || null,
            name: instituteProfile.data?.name || "",
            programmes: instituteProfile.data?.programmes || [],
          }
        : null;

      if (payload) {
        sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
      } else {
        sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      }
    }

    router.push(
      "/dashboard/1.academymanagement/classmanager/createClass",
    );
  };

  const handleEditClass = (asset) => {
    const id = asset?.id || asset?._id;

    if (!id) return;

    router.push(
      `${EDIT_BASE_PATH}/${encodeURIComponent(id)}`,
    );
  };

  return (
    <div className="mx-auto min-h-screen max-w-7xl space-y-6 bg-zinc-50 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-sm">
            <School size={20} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
              Class & Grade Manager
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500">
              Manage the grades, courses, and fee structures offered by your
              institution.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCreateClass}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-zinc-800"
        >
          <Plus size={15} />
          Create New Class
        </button>
      </div>

      {/* Class Table */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <div>
            <h2 className="text-sm font-bold text-zinc-900">
              Registered Classes & Grades
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              {classes.length} registered{" "}
              {classes.length === 1 ? "class" : "classes"}
            </p>
          </div>
        </div>

        {classLoading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-xs text-zinc-500">
            <Loader2 size={18} className="animate-spin" />
            Loading classes...
          </div>
        ) : classError ? (
          <div className="flex items-center gap-2 p-8 text-sm text-red-700">
            <AlertCircle size={18} />
            {classError?.message || "Could not load classes."}
          </div>
        ) : classes.length === 0 ? (
          <div className="p-12 text-center">
            <School size={32} className="mx-auto mb-3 text-zinc-300" />
            <h3 className="text-sm font-semibold text-zinc-800">
              No classes registered
            </h3>
            <p className="mt-1 text-xs text-zinc-500">
              Create your first class to get started.
            </p>
            <button
              type="button"
              onClick={handleCreateClass}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              <Plus size={14} />
              Create Class
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-zinc-50">
                <tr className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  <th className="px-5 py-4">Code</th>
                  <th className="px-5 py-4">Grade / Class</th>
                  <th className="px-5 py-4">Medium / Stream</th>
                  <th className="px-5 py-4">Capacity</th>
                  <th className="px-5 py-4">Fee Structure</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-100">
                {classes.map((asset) => {
                  const data = getClassData(asset);
                  const fees = Array.isArray(data.fees) ? data.fees : [];

                  const totalFees = fees.reduce(
                    (total, fee) => total + (Number(fee.amount) || 0),
                    0,
                  );

                  const id = asset.id || asset._id;

                  return (
                    <tr
                      key={id}
                      className="transition hover:bg-zinc-50"
                    >
                      <td className="px-5 py-4">
                        <span className="rounded bg-zinc-100 px-2 py-1 text-[10px] font-semibold text-zinc-700">
                          {data.code || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-xs font-semibold text-zinc-900">
                          {data.title || "Untitled Class"}
                        </p>
                        {data.grade && (
                          <p className="mt-1 text-[10px] text-zinc-400">
                            {data.grade}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-xs text-zinc-700">
                          {data.medium || "—"}
                        </p>
                        <p className="mt-1 text-[10px] capitalize text-zinc-400">
                          {data.stream || "—"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-xs tabular-nums text-zinc-700">
                        {data.defaultCapacity ?? "—"}
                      </td>

                      <td className="px-5 py-4">
                        {fees.length > 0 ? (
                          <div>
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900">
                              <Wallet size={13} className="text-zinc-400" />
                              {formatAmount(totalFees)}
                            </div>
                            <p className="mt-1 text-[10px] text-zinc-500">
                              {fees.length} fee{" "}
                              {fees.length === 1 ? "type" : "types"}
                            </p>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {fees.slice(0, 3).map((fee, index) => (
                                <span
                                  key={`${fee.name}-${index}`}
                                  className="rounded bg-zinc-100 px-1.5 py-0.5 text-[9px] text-zinc-600"
                                >
                                  {FEE_LABELS[fee.name] || fee.name}
                                </span>
                              ))}
                              {fees.length > 3 && (
                                <span className="text-[9px] text-zinc-400">
                                  +{fees.length - 3} more
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[10px] text-zinc-400">
                            No fees configured
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2 py-1 text-[10px] font-semibold capitalize ${
                            data.status === "active"
                              ? "bg-emerald-50 text-emerald-700"
                              : data.status === "draft"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-zinc-100 text-zinc-600"
                          }`}
                        >
                          {data.status || "Unknown"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleEditClass(asset)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-2 text-[10px] font-semibold text-zinc-700 transition hover:border-zinc-400 hover:bg-white hover:text-zinc-950"
                        >
                          <Pencil size={12} />
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClassManager;
