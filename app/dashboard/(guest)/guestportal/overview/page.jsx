"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowDownLeft,
  SlidersHorizontal,
  ScanEye,
  Building2,
  Users,
  GraduationCap,
  FilePlus,
  BookOpen,
  MessageSquare,
  ShieldCheck,
  Receipt,
  ClipboardCheck,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

const PLATFORM_STATS = [
  {
    label: "Institutions",
    value: "48+",
    sub: "Active organizations on LearnDesk",
    icon: Building2,
  },
  {
    label: "Learners",
    value: "18,400+",
    sub: "Enrolled across programs & cohorts",
    icon: GraduationCap,
  },
  {
    label: "Instructors",
    value: "1,120+",
    sub: "Scheduling, attendance & grading",
    icon: Users,
  },
  {
    label: "Records & Receipts",
    value: "95,000+",
    sub: "Invoices, slips & transcripts",
    icon: Receipt,
  },
];

const CORE_MODULES = [
  {
    title: "Admissions & Data Intake",
    flow: "↗ Intake",
    desc: "Inquiries, pre-enrollment, profile capture, and bulk CSV/XLSX imports.",
    href: "/dashboard/guestportal/inquiry",
  },
  {
    title: "Operations & Approvals",
    flow: "⚙ Manage",
    desc: "Cohorts, rosters, verification queues, role permissions, and sign-offs.",
    href: "/dashboard/guestportal/lms-preview",
  },
  {
    title: "Outputs, Billing & Notices",
    flow: "↙ Outflow",
    desc: "Receipts, financial reports, exports, audit trails, and announcements.",
    href: "/dashboard/4.institute/notices",
  },
];

const HIGHLIGHTS = [
  "Role-based access across guests, learners, instructors, operators, finance, leadership, and admins",
  "Adaptable terminology and structures for schools, academies, training centers, and specialized institutions",
  "Clear separation between intake, management, outputs, and read-only overviews",
];

const Overview = () => {
  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      {/* HERO */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                <ScanEye size={13} />◎ Overview • Guest Portal
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                <Sparkles size={12} />
                Multi-Model Education Platform
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
              LearnDesk Platform Overview
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
              A flexible management system for any education model—combining
              structured intake, role-based operations, reporting outflows, and a
              preview of the upcoming LMS.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard/guestportal/inquiry"
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
              >
                <FilePlus size={16} />
                Apply / Request Demo
                <span className="rounded bg-white/15 px-1.5 py-0.5 text-[11px]">
                  ↗ Intake
                </span>
              </Link>

              <Link
                href="/dashboard/guestportal/lms-preview"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50"
              >
                <BookOpen size={16} />
                LMS Preview
              </Link>
            </div>
          </div>

          {/* FLOW LEGEND */}
          <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50 p-3.5 sm:w-72">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
                <span>↗ Intake</span>
                <ArrowUpRight size={14} />
              </div>
              <p className="mt-1 text-[11px] text-emerald-700">Forms & imports</p>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                <span>↙ Outflow</span>
                <ArrowDownLeft size={14} />
              </div>
              <p className="mt-1 text-[11px] text-amber-800">Exports & slips</p>
            </div>

            <div className="rounded-lg border border-violet-200 bg-violet-50/70 p-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-violet-800">
                <span>⚙ Manage</span>
                <SlidersHorizontal size={14} />
              </div>
              <p className="mt-1 text-[11px] text-violet-700">Queues & rules</p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                <span>◎ View</span>
                <ScanEye size={14} />
              </div>
              <p className="mt-1 text-[11px] text-slate-600">Metrics & previews</p>
            </div>
          </div>
        </div>
      </section>

      {/* PLATFORM SCALE */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {PLATFORM_STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500">
                  {stat.label}
                </span>
                <div className="rounded-lg bg-zinc-100 p-2 text-zinc-700">
                  <Icon size={16} />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-zinc-950">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-zinc-500">{stat.sub}</p>
            </div>
          );
        })}
      </section>

      {/* CORE MODULES */}
      <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-zinc-950">
              System Architecture at a Glance
            </h2>
            <p className="text-xs text-zinc-500">
              Mapped directly to the flow indicators in your sidebar.
            </p>
          </div>
          <span className="hidden items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 sm:inline-flex">
            <ClipboardCheck size={13} />
            RBAC Ready
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {CORE_MODULES.map((mod) => (
            <Link
              key={mod.title}
              href={mod.href}
              className="group rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-4 transition hover:border-zinc-300 hover:bg-white"
            >
              <span className="inline-block rounded border border-zinc-200 bg-white px-2 py-0.5 text-[10px] font-bold text-zinc-700">
                {mod.flow}
              </span>
              <h3 className="mt-2.5 text-sm font-bold text-zinc-950 group-hover:underline">
                {mod.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                {mod.desc}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* HIGHLIGHTS + CTA */}
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950">
            <ShieldCheck size={17} />
            Designed for Any Education Model
          </h2>
          <ul className="space-y-2.5">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-xl border border-zinc-200/70 bg-zinc-50/50 p-3 text-xs leading-relaxed text-zinc-700"
              >
                <CheckCircle2
                  size={15}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-zinc-950 p-5 text-white shadow-sm">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium">
              <MessageSquare size={13} />
              Onboarding
            </div>
            <h3 className="text-lg font-bold">
              Launch your organization on LearnDesk
            </h3>
            <p className="text-xs leading-relaxed text-zinc-300">
              Submit an inquiry to configure roles, intake forms, billing rules,
              and early LMS access.
            </p>
          </div>

          <Link
            href="/dashboard/guestportal/inquiry"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-100"
          >
            Start Inquiry
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Overview;