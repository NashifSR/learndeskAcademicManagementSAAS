
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Package,
  ArrowRight,
  Loader2,
  AlertCircle,
  RefreshCw,
  ShoppingBag,
  GraduationCap,
  Sparkles,
  Layers3,
} from "lucide-react";

import useAssets from "@/API/useAssets";

/* ============================================================
   BUSINESS TYPES
============================================================ */

const BUSINESS_TYPES = [
  { id: "polytechnic", label: "Polytechnic" },
  { id: "madrasa", label: "Madrasa" },
  { id: "school", label: "School" },
  { id: "college", label: "College" },
];

/* ============================================================
   HELPERS
============================================================ */

const getAssetId = (asset) => asset?.id || asset?._id || "";

const formatAmount = (amount) => {
  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount)) return "Price unavailable";
  if (numericAmount === 0) return "Free";

  return `৳${numericAmount.toLocaleString("en-BD")}`;
};

/*
  Keep the route unchanged.
  Build query parameters dynamically.
*/

const buildBuilderUrl = ({ businessType, packageId }) => {
  const params = new URLSearchParams();

  if (businessType) {
    params.set("businessType", businessType);
  }

  if (packageId) {
    params.set("packageId", packageId);
  }

  return `userpackages/packageBuilder?${params.toString()}`;
};

/* ============================================================
   MOCK GRADE PACKAGES
   Display-only fallback. Not purchasable.
============================================================ */

const MOCK_PACKAGES = {
  polytechnic: [
    {
      id: "mock-poly-semester-1",
      type: "access_package",
      status: "active",
      isMock: true,
      businessType: "polytechnic",
      data: {
        name: "1st Semester",
        level: "Diploma in Engineering",
        studentPrice: 150,
        teacherPrice: 400,
        subjectCount: 6,
        description: "Foundation subjects for first-semester diploma students.",
      },
    },
    {
      id: "mock-poly-semester-2",
      type: "access_package",
      status: "active",
      isMock: true,
      businessType: "polytechnic",
      data: {
        name: "2nd Semester",
        level: "Diploma in Engineering",
        studentPrice: 150,
        teacherPrice: 400,
        subjectCount: 6,
        description: "Second-semester diploma subjects and assessments.",
      },
    },
  ],

  madrasa: [
    {
      id: "mock-madrasa-dakhil",
      type: "access_package",
      status: "active",
      isMock: true,
      businessType: "madrasa",
      data: {
        name: "Dakhil",
        level: "Madrasah Education",
        studentPrice: 150,
        teacherPrice: 400,
        subjectCount: 8,
        description: "Dakhil-level subjects and practice assessments.",
      },
    },
    {
      id: "mock-madrasa-alim",
      type: "access_package",
      status: "active",
      isMock: true,
      businessType: "madrasa",
      data: {
        name: "Alim",
        level: "Madrasah Education",
        studentPrice: 180,
        teacherPrice: 450,
        subjectCount: 8,
        description: "Alim-level subjects and practice assessments.",
      },
    },
  ],

  school: [
    {
      id: "mock-school-grade-9",
      type: "access_package",
      status: "active",
      isMock: true,
      businessType: "school",
      data: {
        name: "Grade 9",
        level: "Secondary School",
        studentPrice: 200,
        teacherPrice: 500,
        subjectCount: 10,
        description: "Complete Grade 9 subject catalogue and assessments.",
      },
    },
    {
      id: "mock-school-grade-10",
      type: "access_package",
      status: "active",
      isMock: true,
      businessType: "school",
      data: {
        name: "Grade 10",
        level: "Secondary School",
        studentPrice: 200,
        teacherPrice: 500,
        subjectCount: 10,
        description: "Complete Grade 10 subject catalogue and assessments.",
      },
    },
  ],

  college: [
    {
      id: "mock-college-hsc-1",
      type: "access_package",
      status: "active",
      isMock: true,
      businessType: "college",
      data: {
        name: "HSC 1st Year",
        level: "Higher Secondary",
        studentPrice: 250,
        teacherPrice: 600,
        subjectCount: 6,
        description: "First-year HSC subjects and practice assessments.",
      },
    },
    {
      id: "mock-college-hsc-2",
      type: "access_package",
      status: "active",
      isMock: true,
      businessType: "college",
      data: {
        name: "HSC 2nd Year",
        level: "Higher Secondary",
        studentPrice: 250,
        teacherPrice: 600,
        subjectCount: 6,
        description: "Second-year HSC subjects and practice assessments.",
      },
    },
  ],
};

/* ============================================================
   USER ACCESS / PACKAGE PAGE
============================================================ */

const UserPackages = () => {
  const [activeBusinessType, setActiveBusinessType] = useState("school");

  const {
    assets = [],
    loading,
    error,
    getAssets,
  } = useAssets({
    type: "package",
    businessType: activeBusinessType,
  });

  /* ========================================================
     REAL GRADE PACKAGES
  ======================================================== */

  const realPackages = useMemo(() => {
    if (!Array.isArray(assets)) return [];

    return assets.filter((asset) => {
      const assetBusinessType =
        asset.businessType || asset.data?.businessType;

      return (
        asset.type === "access_package" &&
        asset.status === "active" &&
        assetBusinessType === activeBusinessType
      );
    });
  }, [assets, activeBusinessType]);

  /* ========================================================
     DISPLAY PACKAGES
  ======================================================== */

  const packages = useMemo(() => {
    if (realPackages.length > 0) return realPackages;

    return MOCK_PACKAGES[activeBusinessType] || [];
  }, [realPackages, activeBusinessType]);

  const usingMockData = realPackages.length === 0;

  /* ========================================================
     LOADING
  ======================================================== */

  if (loading) {
    return (
      <main className="min-h-screen bg-brand-bg p-6">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 py-28 text-sm text-brand-muted">
          <Loader2 className="h-5 w-5 animate-spin" />
          Loading available grade packages...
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
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-muted">
            <ShoppingBag size={14} />
            Account & Access
          </div>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-brand-dark">
            Choose Your Access
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-muted">
            Choose your educational institution type and browse
            available grade or level packages.
          </p>
        </section>

        {/* PACKAGE BUILDER CTA */}

        <section className="overflow-hidden rounded-2xl border border-brand-dark bg-brand-dark p-6 text-white sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-muted">
                <Sparkles size={14} />
                Flexible access
              </div>

              <h2 className="mt-3 text-xl font-semibold sm:text-2xl">
                Build Your Own Package
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-brand-muted/50">
                Select a grade package, choose your access type,
                customize your subjects and subscription duration.
              </p>
            </div>

            <Link
              href={buildBuilderUrl({
                businessType: activeBusinessType,
              })}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-card px-5 py-3 text-sm font-semibold text-brand-dark transition hover:bg-brand-border"
            >
              Open Package Builder
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        {/* BUSINESS TYPE TABS */}

        <section>
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-foreground">
              Select Institution Type
            </h2>

            <p className="mt-1 text-xs text-brand-muted">
              Choose the educational category you want to explore.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {BUSINESS_TYPES.map((business) => {
              const isActive = activeBusinessType === business.id;

              return (
                <button
                  key={business.id}
                  type="button"
                  onClick={() => setActiveBusinessType(business.id)}
                  className={`rounded-xl border px-5 py-3 text-sm font-medium transition ${
                    isActive
                      ? "border-brand-dark bg-brand-dark text-white shadow-sm"
                      : "border-brand-border bg-brand-card text-brand-muted hover:border-brand-muted/50 hover:bg-brand-bg"
                  }`}
                >
                  {business.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* ERROR */}

        {error && (
          <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} />
              <span>
                Could not load live packages.
                {usingMockData
                  ? " Showing sample data instead."
                  : " Showing available package data."}
              </span>
            </div>

            {getAssets && (
              <button
                type="button"
                onClick={() => getAssets()}
                className="inline-flex items-center gap-2 self-start rounded-lg border border-amber-200 bg-brand-card px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100"
              >
                <RefreshCw size={13} />
                Try Again
              </button>
            )}
          </div>
        )}

        {/* GRADE PACKAGE LIST */}

        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold capitalize text-foreground">
                {activeBusinessType} Grade Packages
              </h2>

              <p className="mt-1 text-xs text-brand-muted">
                Select a package to explore its included subjects.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {usingMockData && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                  Sample Data
                </span>
              )}

              <span className="rounded-full border border-brand-border bg-brand-card px-3 py-1 text-xs font-medium text-brand-muted">
                {packages.length}{" "}
                {packages.length === 1 ? "Package" : "Packages"}
              </span>
            </div>
          </div>

          {packages.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {packages.map((asset) => {
                const packageData = asset.data || {};
                const packageId = getAssetId(asset);

                const packageName =
                  packageData.name || "Unnamed Grade Package";

                const level = packageData.level || "Academic Programme";

                const studentPrice =
                  packageData.studentPrice ?? packageData.amount;

                const teacherPrice =
                  packageData.teacherPrice ?? packageData.amount;

                const subjectCount = packageData.subjectCount;

                const description =
                  packageData.description ||
                  "Explore the subjects and assessments included in this package.";

                const builderUrl = buildBuilderUrl({
                  businessType: activeBusinessType,
                  packageId: asset.isMock ? undefined : packageId,
                });

                return (
                  <article
                    key={packageId}
                    className="flex flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-card shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    {/* CARD HEADER */}

                    <div className="border-b border-brand-border bg-brand-bg/70 p-5">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-card text-foreground shadow-sm ring-1 ring-brand-border">
                        <GraduationCap size={23} />
                      </div>

                      <p className="mt-4 text-[11px] font-semibold uppercase tracking-wide text-brand-muted">
                        {level}
                      </p>

                      <h3 className="mt-1 text-lg font-semibold text-brand-dark">
                        {packageName}
                      </h3>

                      <p className="mt-2 text-xs leading-relaxed text-brand-muted">
                        {description}
                      </p>
                    </div>

                    {/* PACKAGE DETAILS */}

                    <div className="flex flex-1 flex-col p-5">
                      {subjectCount != null && (
                        <div className="flex items-center gap-2 text-sm text-brand-muted">
                          <Layers3 size={16} />
                          <span>
                            {subjectCount} included subjects
                          </span>
                        </div>
                      )}

                      <div className="mt-5 border-t border-brand-border pt-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-muted">
                          Monthly Access From
                        </p>

                        <div className="mt-3 space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-sm text-brand-muted">
                              Student
                            </span>

                            <span className="text-sm font-semibold text-brand-dark">
                              {formatAmount(studentPrice)}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-3">
                            <span className="text-sm text-brand-muted">
                              Teacher
                            </span>

                            <span className="text-sm font-semibold text-brand-dark">
                              {formatAmount(teacherPrice)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* BUILDER ACTION */}

                      <div className="mt-auto pt-6">
                        <Link
                          href={builderUrl}
                          className="btn btn-primary w-full"
                        >
                          Explore Package
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state rounded-2xl border border-dashed border-brand-border bg-brand-card px-6 py-16">
              <Package className="mx-auto h-8 w-8 text-brand-muted" />

              <h2 className="mt-4 text-base font-semibold text-foreground">
                No Grade Packages Available
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm text-brand-muted">
                There are currently no active packages for this category.
                Please check again later.
              </p>

              {getAssets && (
                <button
                  type="button"
                  onClick={() => getAssets()}
                  className="btn btn-secondary mt-5"
                >
                  <RefreshCw size={13} />
                  Refresh Packages
                </button>
              )}
            </div>
          )}
        </section>

        {/* FOOTNOTE */}

        <div className="border-t border-brand-border pt-5">
          <p className="text-xs leading-relaxed text-brand-muted">
            Personal package access is linked to your account. Institute
            examination access and institute billing are handled separately.
          </p>

          {usingMockData && (
            <p className="mt-2 text-xs text-amber-600">
              Sample prices are for interface testing only. These packages
              cannot be purchased.
            </p>
          )}
        </div>

      </div>
    </main>
  );
};

export default UserPackages;
