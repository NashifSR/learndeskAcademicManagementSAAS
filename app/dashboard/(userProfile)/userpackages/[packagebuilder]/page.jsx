
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  GraduationCap,
  Loader2,
  Package,
  RefreshCw,
  ShoppingBag,
  UserRound,
  AlertCircle,
} from "lucide-react";

import useAssets from "@/API/useAssets";

/* ============================================================
   CONSTANTS
============================================================ */

const ACCESS_TYPES = [
  { id: "student", label: "Student", description: "Take tests and practice assessments." },
  { id: "teacher", label: "Teacher", description: "Take tests and create tests or question papers." },
];

const DURATIONS = [
  { id: "weekly", label: "Weekly", months: 0.25 },
  { id: "monthly", label: "Monthly", months: 1 },
  { id: "yearly", label: "Yearly", months: 12 },
];

/* ============================================================
   HELPERS
============================================================ */

const getAssetId = (asset) =>
  String(asset?.id || asset?._id || "");

const getAssetData = (asset) =>
  asset?.data || asset || {};

const getPackageSubjectRefs = (packageData) => {
  return (
    packageData?.subjectIds ||
    packageData?.subjects ||
    packageData?.includedSubjects ||
    []
  );
};

const getSubjectPrice = (subject, accessType) => {
  const data = getAssetData(subject);
  const pricing = data.pricing || {};

  const rolePricing = pricing[accessType] || {};

  const price =
    rolePricing.monthly ??
    data[`${accessType}Price`] ??
    data.monthlyPrice ??
    data.amount;

  const numericPrice = Number(price);

  return Number.isFinite(numericPrice) ? numericPrice : null;
};

const formatAmount = (amount) => {
  if (amount === null || amount === undefined) {
    return "Price unavailable";
  }

  if (amount === 0) return "Free";

  return `৳${Number(amount).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;
};

const getDurationDiscount = (packageData, duration) => {
  const discounts = packageData?.durationDiscounts || {};

  const discount = Number(discounts[duration] || 0);

  return Number.isFinite(discount)
    ? Math.min(Math.max(discount, 0), 100)
    : 0;
};

/* ============================================================
   PACKAGE BUILDER
============================================================ */

const PackageBuilder = () => {
  const searchParams = useSearchParams();

  const initialBusinessType =
    searchParams.get("businessType") || "school";

  const initialPackageId =
    searchParams.get("packageId") || "";

  const [selectedPackageId, setSelectedPackageId] =
    useState(initialPackageId);

  const [accessType, setAccessType] = useState("student");

  const [duration, setDuration] = useState("monthly");

  const [selectedSubjectIds, setSelectedSubjectIds] =
    useState([]);

  /* ========================================================
     LOAD PACKAGES AND SUBJECTS
  ======================================================== */

  const {
    assets: packageAssets = [],
    loading: packagesLoading,
    error: packagesError,
    getAssets: refreshPackages,
  } = useAssets({
    type: "package",
    businessType: initialBusinessType,
  });

  const {
    assets: subjectAssets = [],
    loading: subjectsLoading,
    error: subjectsError,
    getAssets: refreshSubjects,
  } = useAssets({
    type: "subject",
    businessType: initialBusinessType,
  });

  /* ========================================================
     FILTER PACKAGES
  ======================================================== */

  const availablePackages = useMemo(() => {
    if (!Array.isArray(packageAssets)) return [];

    return packageAssets.filter((asset) => {
      const data = getAssetData(asset);

      const businessType =
        asset.businessType || data.businessType;

      return (
        asset.type === "access_package" &&
        asset.status === "active" &&
        businessType === initialBusinessType
      );
    });
  }, [packageAssets, initialBusinessType]);

  /* ========================================================
     SELECTED PACKAGE
  ======================================================== */

  const selectedPackage = useMemo(() => {
    return availablePackages.find(
      (asset) => getAssetId(asset) === selectedPackageId
    ) || null;
  }, [availablePackages, selectedPackageId]);

  const packageData = useMemo(
    () => getAssetData(selectedPackage),
    [selectedPackage]
  );

  /* ========================================================
     RESOLVE INCLUDED SUBJECTS
  ======================================================== */

  const includedSubjects = useMemo(() => {
    if (!selectedPackage) return [];

    const references = getPackageSubjectRefs(packageData);

    if (!Array.isArray(references)) return [];

    return references.map((reference) => {
      const referenceId =
        typeof reference === "string"
          ? reference
          : reference?.subjectId ||
            reference?.id ||
            reference?._id ||
            "";

      const matchedAsset = subjectAssets.find(
        (subject) => getAssetId(subject) === String(referenceId)
      );

      /*
        Supports both:
        1. Package containing subject IDs.
        2. Package containing embedded subject objects.
      */

      if (matchedAsset) return matchedAsset;

      if (typeof reference === "object" && reference !== null) {
        return {
          ...reference,
          id: referenceId || reference.id,
          data: reference.data || reference,
        };
      }

      return null;
    }).filter(Boolean);
  }, [selectedPackage, packageData, subjectAssets]);

  /* ========================================================
     INITIALIZE SUBJECT SELECTION
  ======================================================== */

  useEffect(() => {
    if (!selectedPackage) {
      setSelectedSubjectIds([]);
      return;
    }

    const ids = includedSubjects
      .map(getAssetId)
      .filter(Boolean);

    setSelectedSubjectIds(ids);
  }, [selectedPackageId, includedSubjects, selectedPackage]);

  /* ========================================================
     SUBJECT SELECTION
  ======================================================== */

  const toggleSubject = (subjectId) => {
    setSelectedSubjectIds((previous) => {
      if (previous.includes(subjectId)) {
        return previous.filter((id) => id !== subjectId);
      }

      return [...previous, subjectId];
    });
  };

  const selectAllSubjects = () => {
    setSelectedSubjectIds(
      includedSubjects.map(getAssetId).filter(Boolean)
    );
  };

  const clearSubjects = () => {
    setSelectedSubjectIds([]);
  };

  /* ========================================================
     PRICE CALCULATION
  ======================================================== */

  const pricing = useMemo(() => {
    const selectedSubjects = includedSubjects.filter((subject) =>
      selectedSubjectIds.includes(getAssetId(subject))
    );

    const prices = selectedSubjects.map((subject) =>
      getSubjectPrice(subject, accessType)
    );

    const hasMissingPrices = prices.some(
      (price) => price === null
    );

    const monthlyTotal = hasMissingPrices
      ? null
      : prices.reduce((total, price) => total + price, 0);

    const durationConfig = DURATIONS.find(
      (item) => item.id === duration
    );

    const discount = getDurationDiscount(packageData, duration);

    const subtotal =
      monthlyTotal === null
        ? null
        : monthlyTotal * (durationConfig?.months || 1);

    const total =
      subtotal === null
        ? null
        : subtotal * (1 - discount / 100);

    return {
      selectedCount: selectedSubjects.length,
      monthlyTotal,
      subtotal,
      discount,
      total,
      hasMissingPrices,
    };
  }, [
    includedSubjects,
    selectedSubjectIds,
    accessType,
    duration,
    packageData,
  ]);

  /* ========================================================
     LOADING
  ======================================================== */

  if (packagesLoading || subjectsLoading) {
    return (
      <main className="min-h-screen bg-brand-bg p-6">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 py-28 text-sm text-brand-muted">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading package builder...
        </div>
      </main>
    );
  }

  /* ========================================================
     PAGE
  ======================================================== */

  return (
    <main className="min-h-screen bg-brand-bg/70 p-6">
      <div className="mx-auto max-w-6xl space-y-8">

        {/* HEADER */}

        <section>
          <Link
            href="../"
            className="mb-5 inline-flex items-center gap-2 text-sm text-brand-muted transition hover:text-brand-dark"
          >
            <ArrowLeft size={16} />
            Back to packages
          </Link>

          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-muted">
            <ShoppingBag size={14} />
            Account & Access
          </div>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-brand-dark">
            Build Your Package
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-muted">
            Choose your academic level, access type, subjects and
            subscription duration.
          </p>
        </section>

        {/* ERRORS */}

        {(packagesError || subjectsError) && (
          <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} />
              <span>
                Some package information could not be loaded.
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                refreshPackages?.();
                refreshSubjects?.();
              }}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-amber-200 bg-brand-card px-3 py-2 text-xs font-medium hover:bg-amber-100"
            >
              <RefreshCw size={13} />
              Retry
            </button>
          </div>
        )}

        {/* PACKAGE SELECTION */}

        <section className="rounded-2xl border border-brand-border bg-brand-card p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-bg text-foreground">
              <GraduationCap size={20} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-brand-dark">
                1. Select Grade / Level
              </h2>

              <p className="text-xs text-brand-muted">
                {initialBusinessType.charAt(0).toUpperCase() +
                  initialBusinessType.slice(1)}
              </p>
            </div>
          </div>

          {availablePackages.length > 0 ? (
            <select
              value={selectedPackageId}
              onChange={(event) =>
                setSelectedPackageId(event.target.value)
              }
              className="w-full rounded-xl border border-brand-border bg-brand-card px-4 py-3 text-sm text-foreground outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-border"
            >
              <option value="">Choose a grade or level</option>

              {availablePackages.map((asset) => {
                const data = getAssetData(asset);

                return (
                  <option
                    key={getAssetId(asset)}
                    value={getAssetId(asset)}
                  >
                    {data.name || "Unnamed Package"}
                    {data.level ? ` — ${data.level}` : ""}
                  </option>
                );
              })}
            </select>
          ) : (
            <div className="rounded-xl border border-dashed border-brand-border bg-brand-bg p-5 text-center">
              <Package className="mx-auto h-7 w-7 text-brand-muted" />

              <p className="mt-2 text-sm font-medium text-foreground">
                No packages available
              </p>

              <p className="mt-1 text-xs text-brand-muted">
                There are no active packages for this category yet.
              </p>
            </div>
          )}
        </section>

        {selectedPackage && (
          <>
            {/* ACCESS TYPE */}

            <section className="rounded-2xl border border-brand-border bg-brand-card p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-bg text-foreground">
                  <UserRound size={20} />
                </div>

                <div>
                  <h2 className="text-base font-semibold text-brand-dark">
                    2. Choose Access Type
                  </h2>

                  <p className="text-xs text-brand-muted">
                    Select the features you want to unlock.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {ACCESS_TYPES.map((type) => {
                  const active = accessType === type.id;

                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setAccessType(type.id)}
                      className={`rounded-xl border p-4 text-left transition ${
                        active
                          ? "border-brand-dark bg-brand-bg ring-1 ring-brand-dark"
                          : "border-brand-border hover:border-brand-muted/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-brand-dark">
                          {type.label}
                        </span>

                        {active && (
                          <Check size={17} className="text-brand-dark" />
                        )}
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-brand-muted">
                        {type.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* SUBJECT SELECTION */}

            <section className="rounded-2xl border border-brand-border bg-brand-card p-5 sm:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-bg text-foreground">
                    <BookOpen size={20} />
                  </div>

                  <div>
                    <h2 className="text-base font-semibold text-brand-dark">
                      3. Select Subjects
                    </h2>

                    <p className="text-xs text-brand-muted">
                      Choose the subjects you want access to.
                    </p>
                  </div>
                </div>

                {includedSubjects.length > 0 && (
                  <div className="flex gap-3 text-xs font-medium">
                    <button
                      type="button"
                      onClick={selectAllSubjects}
                      className="text-foreground hover:text-black"
                    >
                      Select all
                    </button>

                    <button
                      type="button"
                      onClick={clearSubjects}
                      className="text-brand-muted hover:text-foreground"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>

              {includedSubjects.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {includedSubjects.map((subject) => {
                    const subjectId = getAssetId(subject);
                    const data = getAssetData(subject);

                    const name =
                      data.name ||
                      data.title ||
                      subject.name ||
                      "Unnamed Subject";

                    const selected =
                      selectedSubjectIds.includes(subjectId);

                    const price = getSubjectPrice(subject, accessType);

                    return (
                      <button
                        key={subjectId}
                        type="button"
                        onClick={() => toggleSubject(subjectId)}
                        className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                          selected
                            ? "border-brand-dark bg-brand-bg"
                            : "border-brand-border hover:border-brand-muted/50"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            selected
                              ? "border-brand-dark bg-brand-dark text-white"
                              : "border-brand-border bg-brand-card"
                          }`}
                        >
                          {selected && <Check size={13} />}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-foreground">
                            {name}
                          </span>

                          <span className="mt-1 block text-xs text-brand-muted">
                            {formatAmount(price)} / month
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-brand-border bg-brand-bg p-8 text-center">
                  <BookOpen className="mx-auto h-7 w-7 text-brand-muted" />

                  <p className="mt-2 text-sm font-medium text-foreground">
                    No subjects configured
                  </p>

                  <p className="mt-1 text-xs text-brand-muted">
                    This package does not contain any subject references,
                    or its subjects could not be loaded.
                  </p>
                </div>
              )}

              <p className="mt-4 text-xs text-brand-muted">
                {selectedSubjectIds.length} of {includedSubjects.length} subjects selected
              </p>
            </section>

            {/* DURATION */}

            <section className="rounded-2xl border border-brand-border bg-brand-card p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-bg text-foreground">
                  <Clock size={20} />
                </div>

                <div>
                  <h2 className="text-base font-semibold text-brand-dark">
                    4. Subscription Duration
                  </h2>

                  <p className="text-xs text-brand-muted">
                    Choose how long you need access.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {DURATIONS.map((item) => {
                  const active = duration === item.id;

                  const discount = getDurationDiscount(
                    packageData,
                    item.id
                  );

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setDuration(item.id)}
                      className={`rounded-xl border p-4 text-left transition ${
                        active
                          ? "border-brand-dark bg-brand-bg ring-1 ring-brand-dark"
                          : "border-brand-border hover:border-brand-muted/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-brand-dark">
                          {item.label}
                        </span>

                        {active && (
                          <Check size={16} />
                        )}
                      </div>

                      <p className="mt-2 text-xs text-brand-muted">
                        {item.id === "weekly"
                          ? "7 days"
                          : item.id === "monthly"
                            ? "30 days"
                            : "12 months"}
                      </p>

                      {discount > 0 && (
                        <p className="mt-2 text-xs font-semibold text-emerald-700">
                          {discount}% discount
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* ORDER SUMMARY */}

            <section className="rounded-2xl border border-brand-dark bg-brand-dark p-5 text-white sm:p-7">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                <ShoppingBag size={15} />
                Order Summary
              </div>

              <h2 className="mt-3 text-xl font-semibold">
                {packageData.name || "Selected Package"}
              </h2>

              <p className="mt-1 text-sm text-brand-muted">
                {packageData.level || initialBusinessType}
              </p>

              <div className="mt-6 space-y-4 border-t border-white/15 pt-5">
                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-brand-muted">Access type</span>
                  <span className="font-medium capitalize">
                    {accessType}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-brand-muted">Selected subjects</span>
                  <span className="font-medium">
                    {pricing.selectedCount}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-brand-muted">Duration</span>
                  <span className="font-medium capitalize">
                    {duration}
                  </span>
                </div>

                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-brand-muted">Monthly subtotal</span>
                  <span className="font-medium">
                    {formatAmount(pricing.monthlyTotal)}
                  </span>
                </div>

                {pricing.discount > 0 && (
                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-brand-muted">Discount</span>
                    <span className="font-medium text-emerald-400">
                      {pricing.discount}%
                    </span>
                  </div>
                )}

                <div className="flex items-end justify-between gap-4 border-t border-white/15 pt-5">
                  <div>
                    <p className="text-xs text-brand-muted">
                      Estimated total
                    </p>

                    <p className="mt-1 text-2xl font-semibold">
                      {formatAmount(pricing.total)}
                    </p>
                  </div>

                  <span className="text-xs text-brand-muted">
                    {duration}
                  </span>
                </div>
              </div>

              {pricing.hasMissingPrices && (
                <p className="mt-5 rounded-lg border border-amber-700/50 bg-amber-950/40 p-3 text-xs leading-relaxed text-amber-200">
                  Some selected subjects do not have a configured price
                  for this access type. The final price cannot be
                  calculated yet.
                </p>
              )}

              {selectedSubjectIds.length === 0 && (
                <p className="mt-5 rounded-lg border border-amber-700/50 bg-amber-950/40 p-3 text-xs text-amber-200">
                  Select at least one subject to continue.
                </p>
              )}

              <p className="mt-5 text-xs leading-relaxed text-brand-muted">
                This is a price preview. The server must calculate and
                verify the final amount before payment.
              </p>
            </section>
          </>
        )}

        {/* NO PACKAGE SELECTED */}

        {!selectedPackage && availablePackages.length > 0 && (
          <div className="rounded-2xl border border-dashed border-brand-border bg-brand-card px-6 py-12 text-center">
            <Package className="mx-auto h-8 w-8 text-brand-muted" />

            <h2 className="mt-4 text-base font-semibold text-foreground">
              Choose a package to get started
            </h2>

            <p className="mt-2 text-sm text-brand-muted">
              Select a grade or level above to load its subjects and
              configure your access.
            </p>
          </div>
        )}

      </div>
    </main>
  );
};

export default PackageBuilder;
