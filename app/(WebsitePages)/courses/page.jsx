"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  BookOpen,
  Clock,
  User,
  CheckCircle2,
  ShoppingBag,
  GraduationCap,
  Hash,
  Loader2,
  ChevronDown,
  ChevronUp,
  Layers,
} from "lucide-react";
import useAssets from "@/API/useAssets";

const extractCartId = (entry) =>
  typeof entry === "string" ? entry : entry?.courseId || entry?.id || entry?._id;

export default function Courses() {
  const { assets: rawAssets = [], loading } = useAssets({
    category: "course",
  });

  const courseAssets = useMemo(
    () => rawAssets.filter((item) => item.type === "course"),
    [rawAssets]
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [cartIds, setCartIds] = useState([]);
  const [expandedCourseId, setExpandedCourseId] = useState(null);

  const availableCategories = useMemo(() => {
    const unique = Array.from(
      new Set(courseAssets.map((item) => item.category).filter(Boolean))
    );
    return ["All", ...unique];
  }, [courseAssets]);

  useEffect(() => {
    const syncCart = () => {
      try {
        const storedCart = JSON.parse(localStorage.getItem("cart") || "[]");
        const ids = Array.isArray(storedCart)
          ? storedCart.map(extractCartId).filter(Boolean)
          : [];
        setCartIds(ids);
      } catch (e) {
        console.error("Failed to sync cart:", e);
      }
    };

    syncCart();
    window.addEventListener("cartUpdated", syncCart);
    return () => window.removeEventListener("cartUpdated", syncCart);
  }, []);

  const handleToggleCart = (courseAsset) => {
    try {
      const storedCart = JSON.parse(localStorage.getItem("cart") || "[]");
      const safeCart = Array.isArray(storedCart) ? storedCart : [];
      const courseId = courseAsset._id || courseAsset.qualificationCode;
      const alreadyExists = safeCart.some(
        (item) => extractCartId(item) === courseId
      );

      const data = courseAsset.data || {};
      const resolvedPrice = Number(data.price || 0);

      let updatedCart;
      if (alreadyExists) {
        updatedCart = safeCart.filter(
          (item) => extractCartId(item) !== courseId
        );
      } else {
        updatedCart = [
          ...safeCart,
          {
            courseId: courseId,
            id: courseId,
            title: data.qualificationTitle || data.subject,
            subjectCode: courseAsset.qualificationCode || data.code,
            department: courseAsset.sector,
            semester: data.level,
            price: resolvedPrice,
            amount: resolvedPrice,
            educationType: data.subject || courseAsset.category,
            quantity: 1,
          },
        ];
      }

      localStorage.setItem("cart", JSON.stringify(updatedCart));
      window.dispatchEvent(new Event("cartUpdated"));
      setCartIds(updatedCart.map(extractCartId).filter(Boolean));
    } catch (err) {
      console.error("Cart update failed:", err);
    }
  };

  const filteredCourses = courseAssets.filter((item) => {
    const data = item.data || {};
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      data.qualificationTitle?.toLowerCase().includes(q) ||
      data.subject?.toLowerCase().includes(q) ||
      item.qualificationCode?.toLowerCase().includes(q) ||
      data.description?.toLowerCase().includes(q);

    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-brand-bg pb-20">
      {/* Header Banner */}
      <div className="border-b border-brand-border bg-brand-card">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary/10 px-3 py-1 text-xs font-semibold text-brand-primary">
              <GraduationCap size={14} /> TVET & Vocational Qualifications
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-dark sm:text-4xl">
              Certified Training Programs & Qualifications
            </h1>
            <p className="mt-2 text-base text-brand-muted">
              Explore nationally recognized competency-based courses, curriculum frameworks, and full-trade certifications.
            </p>
          </div>

          {/* Search & Category Filter */}
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-md flex-1">
              <Search
                className="absolute left-3.5 top-3 text-brand-muted"
                size={18}
              />
              <input
                type="text"
                placeholder="Search course title, subject, or code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-brand-border bg-brand-card py-2.5 pl-10 pr-4 text-sm text-brand-dark shadow-sm outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20"
              />
            </div>

            {availableCategories.length > 2 && (
              <div className="flex flex-wrap gap-1.5">
                {availableCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      selectedCategory === cat
                        ? "bg-brand-dark text-white shadow-sm"
                        : "border border-brand-border bg-brand-card text-brand-muted hover:bg-brand-bg hover:text-brand-dark"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Courses List / Single Card View */}
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-brand-border bg-brand-card p-16 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
            <p className="mt-3 text-sm font-medium text-brand-muted">
              Loading courses from server...
            </p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="rounded-2xl border border-brand-border bg-brand-card p-12 text-center">
            <BookOpen className="mx-auto h-12 w-12 text-brand-muted/50" />
            <h3 className="mt-4 text-lg font-bold text-brand-dark">
              No courses found
            </h3>
            <p className="mt-1 text-sm text-brand-muted">
              Try searching with a different keyword or category.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredCourses.map((courseAsset) => {
              const data = courseAsset.data || {};
              const courseId = courseAsset._id || courseAsset.qualificationCode;
              const isInCart = cartIds.includes(courseId);
              const isExpanded = expandedCourseId === courseId;

              const modulesList = data.courses || data.modules || [];
              const totalModules = modulesList.length;

              return (
                <div
                  key={courseId}
                  className="overflow-hidden rounded-2xl border border-brand-border bg-brand-card shadow-sm transition hover:shadow-md"
                >
                  <div className="p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {courseAsset.qualificationCode && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-brand-dark px-3 py-1 text-xs font-bold text-white">
                            <Hash size={12} />
                            {courseAsset.qualificationCode}
                          </span>
                        )}
                        <span className="rounded-lg bg-brand-primary/10 px-3 py-1 text-xs font-semibold text-brand-primary">
                          {data.level || "NSQF Level"}
                        </span>
                        <span className="rounded-lg bg-brand-bg px-3 py-1 text-xs font-medium text-brand-muted border border-brand-border">
                          {courseAsset.framework || "TVET"}
                        </span>
                      </div>

                      <span className="text-xs font-medium text-brand-muted">
                        {courseAsset.sector}
                      </span>
                    </div>

                    <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-brand-dark sm:text-3xl">
                      {data.qualificationTitle || data.subject}
                    </h2>

                    <p className="mt-3 text-base text-brand-muted">
                      {data.description}
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-brand-border/60 pt-4 text-xs font-medium text-brand-muted">
                      <div className="flex items-center gap-1.5">
                        <Clock size={16} className="text-brand-primary" />
                        {data.totalDurationHours || "Self-paced"}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <BookOpen size={16} className="text-brand-primary" />
                        {totalModules} Modules / CBLMs Included
                      </div>
                      {data.instructor && (
                        <div className="flex items-center gap-1.5">
                          <User size={16} className="text-brand-primary" />
                          {data.instructor.name} ({data.instructor.designation})
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Expandable Module Outline */}
                  {isExpanded && modulesList.length > 0 && (
                    <div className="border-t border-brand-border bg-brand-bg/50 p-6 sm:p-8 space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-brand-dark flex items-center gap-1.5">
                        <Layers size={14} /> Course Modules & Curriculum Structure ({totalModules})
                      </h4>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {modulesList.map((mod, idx) => (
                          <div
                            key={mod.courseId || mod.cblmId || idx}
                            className="rounded-xl border border-brand-border bg-brand-card p-4 space-y-1.5 shadow-xs"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-brand-primary">
                                {mod.code || `Module ${idx + 1}`}
                              </span>
                              <span className="text-[11px] text-brand-muted">
                                {mod.durationHours ? `${mod.durationHours} Hours` : mod.duration}
                              </span>
                            </div>
                            <h5 className="font-bold text-brand-dark text-sm">
                              {mod.title}
                            </h5>
                            <p className="text-xs text-brand-muted line-clamp-2">
                              {mod.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Card Footer Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-brand-border bg-brand-bg/40 px-6 py-4 sm:px-8">
                    <div>
                      <p className="text-xs text-brand-muted">Full Course Fee</p>
                      <p className="text-xl font-extrabold text-brand-dark">
                        ৳{Number(data.price || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      {modulesList.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCourseId(isExpanded ? null : courseId)
                          }
                          className="flex items-center gap-1.5 rounded-xl border border-brand-border bg-brand-card px-4 py-2.5 text-xs font-semibold text-brand-dark transition hover:bg-brand-bg"
                        >
                          {isExpanded ? (
                            <>
                              Hide Modules <ChevronUp size={15} />
                            </>
                          ) : (
                            <>
                              View Modules ({totalModules}) <ChevronDown size={15} />
                            </>
                          )}
                        </button>
                      )}

                      <Link
                        href={`/courses/${courseId}`}
                        className="rounded-xl border border-brand-border bg-brand-card px-4 py-2.5 text-xs font-semibold text-brand-dark transition hover:bg-brand-bg"
                      >
                        Syllabus
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleToggleCart(courseAsset)}
                        className={`flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-semibold shadow-sm transition ${
                          isInCart
                            ? "bg-emerald-600 text-white hover:bg-emerald-700"
                            : "bg-brand-dark text-white hover:bg-brand-primary"
                        }`}
                      >
                        {isInCart ? (
                          <>
                            <CheckCircle2 size={15} /> Enrolled / Added
                          </>
                        ) : (
                          <>
                            <ShoppingBag size={15} /> Enroll Now
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}