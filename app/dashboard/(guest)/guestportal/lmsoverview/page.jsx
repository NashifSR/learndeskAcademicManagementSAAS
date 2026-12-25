"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Layers,
  Video,
  ClipboardCheck,
  Award,
  Sparkles,
  Search,
  ArrowUpRight,
  ScanEye,
  Clock,
  Users,
  CheckCircle2,
  FolderKanban,
} from "lucide-react";

const LMS_METRICS = [
  { label: "Total Courses", value: "36", sub: "Across core & elective tracks", icon: BookOpen },
  { label: "Modules & Lessons", value: "420+", sub: "Structured video, text & labs", icon: Layers },
  { label: "Interactive Assessments", value: "145", sub: "Quizzes, rubrics & capstones", icon: ClipboardCheck },
  { label: "Completion Certificates", value: "8,900+", sub: "Verifiable learner outputs", icon: Award },
];

const SAMPLE_COURSES = [
  {
    id: "foundations-101",
    title: "Digital Foundations & Workflows",
    category: "Core",
    format: "Self-Paced + Live",
    modules: 8,
    lessons: 34,
    duration: "6 wks",
    learners: "2,400+",
    status: "Ready",
  },
  {
    id: "quantitative-methods",
    title: "Applied Quantitative & Analytical Methods",
    category: "STEM",
    format: "Cohort",
    modules: 12,
    lessons: 56,
    duration: "10 wks",
    learners: "1,850+",
    status: "Ready",
  },
  {
    id: "instructional-ops",
    title: "Instructional Design & Assessment Ops",
    category: "Faculty",
    format: "Workshop",
    modules: 6,
    lessons: 22,
    duration: "4 wks",
    learners: "940+",
    status: "Preview",
  },
  {
    id: "governance-compliance",
    title: "Institutional Policy & Records",
    category: "Operations",
    format: "On-Demand",
    modules: 5,
    lessons: 18,
    duration: "3 wks",
    learners: "1,320+",
    status: "Preview",
  },
];

const CAPABILITIES = [
  {
    title: "Course & Module Builder",
    flow: "⚙ Manage",
    desc: "Organize tracks, prerequisites, pacing rules, and cohort visibility.",
    icon: FolderKanban,
  },
  {
    title: "Multi-Format Lessons",
    flow: "↗ Intake",
    desc: "Combine recorded lectures, reading packets, attachments, and assignments.",
    icon: Video,
  },
  {
    title: "Progress, Grades & Exports",
    flow: "↙ Outflow",
    desc: "Track completion rates, export gradebooks, and issue certificates.",
    icon: CheckCircle2,
  },
];

const LMSOverview = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [query, setQuery] = useState("");

  const categories = ["All", "Core", "STEM", "Faculty", "Operations"];

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SAMPLE_COURSES.filter((course) => {
      const matchesCategory =
        selectedCategory === "All" || course.category === selectedCategory;
      const matchesQuery =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        course.format.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, query]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      {/* HEADER */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                <ScanEye size={13} />◎ Overview • LMS Showcase
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
                <Sparkles size={12} />
                Roadmap Preview
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
              Learning Management System Overview
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600">
              A look at the course catalog scale, lesson formats, assessment
              engines, and credential outputs planned for LearnDesk.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/dashboard/guestportal/inquiry?interest=lms-preview"
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Request LMS Access
              <ArrowUpRight size={15} />
            </Link>
            <Link
              href="/dashboard/guestportal/overview"
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50"
            >
              Platform Overview
            </Link>
          </div>
        </div>
      </section>

      {/* CATALOG SCALE METRICS */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {LMS_METRICS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500">
                  {item.label}
                </span>
                <div className="rounded-lg bg-zinc-100 p-2 text-zinc-700">
                  <Icon size={16} />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-zinc-950">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-zinc-500">{item.sub}</p>
            </div>
          );
        })}
      </section>

      {/* SAMPLE CATALOG */}
      <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-zinc-950">
              Sample Course Library
            </h2>
            <p className="text-xs text-zinc-500">
              Filter by track or search to preview how courses and modules scale.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search courses..."
                className="rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pl-8 pr-3 text-xs text-zinc-800 outline-none focus:border-zinc-400 focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    selectedCategory === cat
                      ? "bg-zinc-950 text-white"
                      : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="rounded-xl border border-zinc-200/90 bg-zinc-50/40 p-4 transition hover:border-zinc-300 hover:bg-white"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md bg-zinc-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                    {course.category}
                  </span>
                  <span className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-600">
                    {course.format}
                  </span>
                </div>
                <span className="rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-700">
                  {course.status}
                </span>
              </div>

              <h3 className="mt-3 text-base font-bold text-zinc-950">
                {course.title}
              </h3>

              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-zinc-600">
                <span className="inline-flex items-center gap-1">
                  <Layers size={13} className="text-zinc-400" />
                  {course.modules} modules • {course.lessons} lessons
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={13} className="text-zinc-400" />
                  {course.duration}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users size={13} className="text-zinc-400" />
                  {course.learners} learners
                </span>
              </div>
            </div>
          ))}

          {filteredCourses.length === 0 && (
            <div className="col-span-full rounded-xl border border-dashed border-zinc-200 p-8 text-center text-sm text-zinc-500">
              No courses match your current filter.
            </div>
          )}
        </div>
      </section>

      {/* LMS CAPABILITIES */}
      <section className="grid gap-4 md:grid-cols-3">
        {CAPABILITIES.map((cap) => {
          const Icon = cap.icon;
          return (
            <div
              key={cap.title}
              className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-lg bg-zinc-100 p-2 text-zinc-800">
                  <Icon size={17} />
                </div>
                <span className="rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] font-bold text-zinc-700">
                  {cap.flow}
                </span>
              </div>
              <h3 className="mt-3 text-sm font-bold text-zinc-950">
                {cap.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                {cap.desc}
              </p>
            </div>
          );
        })}
      </section>
    </div>
  );
};

export default LMSOverview;