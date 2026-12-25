"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Search } from "lucide-react";

const PACKAGES = [
  { id: "stu-tier-1", audience: "student", tier: "Tier 1", name: "Learner Base", price: 0, seats: "1 learner", features: ["Enrolled modules & schedules", "Premade exams", "Results & fee slips"] },
  { id: "stu-tier-2", audience: "student", tier: "Tier 2", name: "Learner Builder", price: 299, seats: "1 learner", popular: true, features: ["Everything in Tier 1", "Custom exams & modules", "Timed mocks & drills"] },
  { id: "stu-tier-3", audience: "student", tier: "Tier 3", name: "Learner Creator", price: 599, seats: "1 learner", features: ["Everything in Tier 2", "Paid modules & bundles", "Creator stats & exports"] },
  { id: "tch-tier-1", audience: "teacher", tier: "Tier 1", name: "Solo Starter", price: 499, seats: "1 tutor", features: ["Small student roster", "Lessons & notices", "Basic exams"] },
  { id: "tch-tier-2", audience: "teacher", tier: "Tier 2", name: "Practice Builder", price: 1199, seats: "1 tutor", popular: true, features: ["Everything in Tier 1", "Question banks & auto-grading", "Reports & receipts"] },
  { id: "tch-tier-3", audience: "teacher", tier: "Tier 3", name: "Academy Pro", price: 2499, seats: "Solo + TA", features: ["Everything in Tier 2", "TA delegation", "Paid bundles & exports"] },
  { id: "org-tier-1", audience: "institution", tier: "Tier 1", name: "Core Campus", price: 4999, seats: "Up to 250 learners", features: ["RBAC portals", "Rosters & attendance", "Fee tracking"] },
  { id: "org-tier-2", audience: "institution", tier: "Tier 2", name: "Operations & Finance", price: 9999, seats: "Up to 1,500 learners", popular: true, features: ["Everything in Tier 1", "CSV/XLSX bulk intake", "Payroll & reports"] },
  { id: "org-tier-3", audience: "institution", tier: "Tier 3", name: "Enterprise Multi-Site", price: null, seats: "Custom", features: ["Everything in Tier 2", "Multi-branch rollups", "Audit logs & policy toggles"] },
];

const getCheckoutUrl = (pkg) => {
  const params = new URLSearchParams({
    id: pkg.id,
    name: pkg.name,
    tier: pkg.tier,
    audience: pkg.audience,
    seats: pkg.seats,
    price: pkg.price == null ? "custom" : String(pkg.price),
  });
  return `/dashboard/guestportal/packages/checkout?${params.toString()}`;
};

export default function Packages() {
  const [audience, setAudience] = useState("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PACKAGES.filter((pkg) => {
      const okAudience = audience === "all" || pkg.audience === audience;
      const okQuery =
        !q ||
        pkg.name.toLowerCase().includes(q) ||
        pkg.tier.toLowerCase().includes(q) ||
        pkg.features.some((f) => f.toLowerCase().includes(q));
      return okAudience && okQuery;
    });
  }, [audience, query]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-950">Packages</h1>
          <p className="text-sm text-zinc-500">BDT monthly plans</p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search..."
            className="w-full rounded-lg border border-zinc-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-zinc-400"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", "student", "teacher", "institution"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setAudience(tab)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize ${
              audience === tab
                ? "border-zinc-950 bg-zinc-950 text-white"
                : "border-zinc-200 bg-white text-zinc-700"
            }`}
          >
            {tab === "all" ? "All" : tab}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((pkg) => (
          <div
            key={pkg.id}
            className={`flex flex-col justify-between rounded-xl border bg-white p-5 ${
              pkg.popular ? "border-zinc-950" : "border-zinc-200"
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span className="capitalize">{pkg.audience} · {pkg.tier}</span>
                {pkg.popular && (
                  <span className="rounded bg-zinc-950 px-2 py-0.5 text-[10px] font-semibold text-white">
                    Popular
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-lg font-bold text-zinc-950">{pkg.name}</h2>
                <p className="text-xs text-zinc-500">{pkg.seats}</p>
              </div>

              <div className="border-y border-zinc-100 py-2.5 text-2xl font-bold text-zinc-950">
                {pkg.price == null ? "Custom" : `৳${pkg.price.toLocaleString()}`}
                {pkg.price != null && (
                  <span className="ml-1 text-xs font-normal text-zinc-500">/ mo</span>
                )}
              </div>

              <ul className="space-y-1.5 text-xs text-zinc-700">
                {pkg.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check size={14} className="shrink-0 text-emerald-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={getCheckoutUrl(pkg)}
              className="mt-5 block rounded-lg bg-zinc-950 px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-zinc-800"
            >
              {pkg.price == null ? "Request Quote" : "Buy Package"}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}