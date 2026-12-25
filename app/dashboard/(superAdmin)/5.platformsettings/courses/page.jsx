
"use client";

import React, { useMemo, useState, useEffect } from "react";
import {
  BookOpen,
  Search,
  Clock3,
  UserRound,
  Tag,
  Wallet,
  X,
  ArrowRight,
  GraduationCap,
  AlertCircle,
  Loader2,
  BookMarked,
} from "lucide-react";

import useAssets from "@/API/useAssets";

/* ============================================================
   HELPERS
============================================================ */

const getCourseData = (asset) => {
  if (!asset) return {};

  let data = asset.data || {};

  // Handle cases where the API returns data as a JSON string.
  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch {
      data = {};
    }
  }

  return data && typeof data === "object" ? data : {};
};

const formatPrice = (price) => {
  if (price === undefined || price === null || price === "") {
    return "Fee not specified";
  }

  const amount = Number(price);

  if (!Number.isFinite(amount)) return "Fee not specified";
  if (amount <= 0) return "Free";

  return `৳${amount.toLocaleString("en-BD")}`;
};

const getAssetId = (asset) => asset?.id || asset?._id;

/* ============================================================
   COURSE CARD
============================================================ */

function CourseCard({ asset, onView }) {
  const course = getCourseData(asset);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-zinc-300 hover:shadow-lg">
      {/* Card Header */}
      <div className="relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br from-zinc-900 to-zinc-700">
        <BookOpen
          size={54}
          strokeWidth={1.2}
          className="text-white/80 transition duration-300 group-hover:scale-110"
        />

        <span className="absolute right-4 top-4 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur">
          Published
        </span>

        <span className="absolute bottom-4 left-4 rounded-md bg-white/15 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur">
          {course.code || "COURSE"}
        </span>
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            {course.category || "General"}
          </p>

          <h2 className="line-clamp-2 text-lg font-bold leading-snug text-zinc-950">
            {course.title || "Untitled Course"}
          </h2>
        </div>

        <p className="mb-5 line-clamp-3 min-h-[60px] text-xs leading-relaxed text-zinc-500">
          {course.description || "Course information will be available soon."}
        </p>

        <div className="mt-auto space-y-3 border-t border-zinc-100 pt-4">
          <div className="flex items-center justify-between gap-3 text-xs text-zinc-600">
            <span className="flex items-center gap-2">
              <UserRound size={14} className="text-zinc-400" />
              Instructor
            </span>

            <span className="max-w-[55%] truncate font-medium text-zinc-800">
              {course.instructor || "Not assigned"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 text-xs text-zinc-600">
            <span className="flex items-center gap-2">
              <Clock3 size={14} className="text-zinc-400" />
              Duration
            </span>

            <span className="font-medium text-zinc-800">
              {course.durationHours
                ? `${course.durationHours} hours`
                : "Not specified"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 text-xs text-zinc-600">
            <span className="flex items-center gap-2">
              <Wallet size={14} className="text-zinc-400" />
              Course Fee
            </span>

            <span className="font-bold text-zinc-950">
              {formatPrice(course.price)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onView(asset)}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-3 text-xs font-semibold text-white transition hover:bg-zinc-700"
        >
          View Course Details
          <ArrowRight size={14} />
        </button>
      </div>
    </article>
  );
}

/* ============================================================
   COURSE DETAILS MODAL
============================================================ */

function CourseDetailsModal({ asset, onClose }) {
  const course = getCourseData(asset);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-details-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="relative overflow-hidden bg-zinc-950 px-6 py-8 text-white sm:px-8">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close course details"
            className="absolute right-5 top-5 rounded-lg p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <X size={20} />
          </button>

          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
            <BookOpen size={24} />
          </div>

          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
            {course.category || "Course"}
          </p>

          <h2
            id="course-details-title"
            className="max-w-lg text-2xl font-bold"
          >
            {course.title || "Untitled Course"}
          </h2>

          <p className="mt-2 text-xs text-zinc-400">
            Course Code: {course.code || "Not specified"}
          </p>
        </div>

        {/* Modal Body */}
        <div className="space-y-6 p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-zinc-50 p-4">
              <UserRound size={18} className="mb-3 text-zinc-500" />
              <p className="text-[10px] text-zinc-500">Instructor</p>
              <p className="mt-1 text-sm font-semibold text-zinc-900">
                {course.instructor || "Not assigned"}
              </p>
            </div>

            <div className="rounded-xl bg-zinc-50 p-4">
              <Clock3 size={18} className="mb-3 text-zinc-500" />
              <p className="text-[10px] text-zinc-500">Duration</p>
              <p className="mt-1 text-sm font-semibold text-zinc-900">
                {course.durationHours
                  ? `${course.durationHours} hours`
                  : "Not specified"}
              </p>
            </div>

            <div className="rounded-xl bg-zinc-50 p-4">
              <Wallet size={18} className="mb-3 text-zinc-500" />
              <p className="text-[10px] text-zinc-500">Course Fee</p>
              <p className="mt-1 text-sm font-semibold text-zinc-900">
                {formatPrice(course.price)}
              </p>
            </div>
          </div>

          <section>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-zinc-950">
              <BookMarked size={17} />
              About This Course
            </h3>

            <p className="whitespace-pre-wrap text-sm leading-7 text-zinc-600">
              {course.description ||
                "Detailed course information has not been provided yet."}
            </p>
          </section>

          <div className="flex items-center justify-between border-t border-zinc-100 pt-5">
            <span className="flex items-center gap-2 text-xs font-medium text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Available Course
            </span>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   MAIN PAGE
============================================================ */

export default function CoursesPage() {
  const { assets = [], loading, error } = useAssets({
    type: "course",
  });

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Only published courses belong in the public catalogue.
  const publishedCourses = useMemo(() => {
    return assets.filter((asset) => {
      const course = getCourseData(asset);

      return (
        String(course.status || asset.status || "").toLowerCase() ===
        "published"
      );
    });
  }, [assets]);

  // Build category options from published courses.
  const categories = useMemo(() => {
    return [
      ...new Set(
        publishedCourses
          .map((asset) => getCourseData(asset).category)
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [publishedCourses]);

  // Search and category filtering.
  const filteredCourses = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return publishedCourses.filter((asset) => {
      const course = getCourseData(asset);

      const matchesSearch =
        !searchText ||
        [
          course.title,
          course.code,
          course.category,
          course.instructor,
          course.description,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(searchText)
          );

      const matchesCategory =
        selectedCategory === "all" ||
        course.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [publishedCourses, search, selectedCategory]);

  return (
    <main className="min-h-screen bg-zinc-50">
      {/* Hero / Page Header */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-950 text-white">
              <GraduationCap size={25} />
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
                Learning Portal
              </p>

              <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                Explore Our Courses
              </h1>
            </div>
          </div>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-zinc-500">
            Discover available courses, explore their details, and find
            learning opportunities that match your interests and goals.
          </p>

          <div className="mt-7 flex flex-wrap gap-3 text-xs text-zinc-500">
            <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2">
              <strong className="text-zinc-950">
                {publishedCourses.length}
              </strong>{" "}
              Published Courses
            </span>

            <span className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2">
              <strong className="text-zinc-950">
                {categories.length}
              </strong>{" "}
              Categories
            </span>
          </div>
        </div>
      </section>

      {/* Catalogue */}
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        {/* Search and Filters */}
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search courses, subjects, instructors..."
              className="w-full rounded-xl border border-zinc-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-zinc-400 focus:border-zinc-500 focus:ring-2 focus:ring-zinc-100"
            />
          </div>

          <div className="relative sm:w-64">
            <Tag
              size={15}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
            />

            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="w-full appearance-none rounded-xl border border-zinc-200 bg-white py-3 pl-10 pr-4 text-sm text-zinc-700 outline-none focus:border-zinc-500"
            >
              <option value="all">All Categories</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Result Count */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-900">
            Available Courses
          </h2>

          <p className="text-xs text-zinc-500">
            {filteredCourses.length} result
            {filteredCourses.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-zinc-200 bg-white">
            <Loader2 size={27} className="animate-spin text-zinc-500" />
            <p className="text-sm text-zinc-500">Loading courses...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <AlertCircle size={28} className="mb-3 text-red-500" />

            <h3 className="text-sm font-bold text-red-900">
              Unable to load courses
            </h3>

            <p className="mt-2 max-w-md text-xs text-red-700">
              {error.message ||
                "Something went wrong while retrieving the course catalogue."}
            </p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredCourses.length === 0 && (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100">
              <BookOpen size={25} className="text-zinc-400" />
            </div>

            <h3 className="text-base font-bold text-zinc-900">
              {publishedCourses.length === 0
                ? "No courses available yet"
                : "No matching courses found"}
            </h3>

            <p className="mt-2 max-w-sm text-xs leading-6 text-zinc-500">
              {publishedCourses.length === 0
                ? "Published courses will appear here when they become available."
                : "Try another search term or select a different category."}
            </p>

            {(search || selectedCategory !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("all");
                }}
                className="mt-5 text-xs font-semibold text-zinc-900 underline underline-offset-4"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Course Grid */}
        {!loading && !error && filteredCourses.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((asset) => (
              <CourseCard
                key={getAssetId(asset)}
                asset={asset}
                onView={setSelectedCourse}
              />
            ))}
          </div>
        )}
      </section>

      {/* Course Details */}
      {selectedCourse && (
        <CourseDetailsModal
          asset={selectedCourse}
          onClose={() => setSelectedCourse(null)}
        />
      )}
    </main>
  );
}
