"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  ClipboardList,
  Users,
  TrendingUp,
} from "lucide-react";
import useAssets from "@/API/useAssets";

const Results = () => {
  const {
    assets: batches = [],
    loading,
    error,
    getAssets: refresh,
  } = useAssets({
    type: "batches",
    pagination: { page: 1, limit: 1000 },
  });

  console.log("USEASSETS RESPONSE:", {
    batches,
    loading,
    error,
  });

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [batchFilter, setBatchFilter] = useState("all");
  const [assessmentFilter, setAssessmentFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [view, setView] = useState("assessment");

  const batchOptions = useMemo(
    () =>
      batches.map((batch) => ({
        id: batch.id || batch._id,
        name: batch.data?.batchName || "Unnamed batch",
        className: batch.data?.className || "—",
      })),
    [batches],
  );

  const classOptions = useMemo(
    () => [...new Set(batchOptions.map((b) => b.className))].sort(),
    [batchOptions],
  );

  // Read assessment and student marks directly from batch results.
  const rows = useMemo(() => {
    const result = [];

    batches.forEach((batch) => {
      const data = batch.data || {};
      const batchId = batch.id || batch._id;
      const assessments = Array.isArray(data.results) ? data.results : [];

      assessments.forEach((assessment, index) => {
        const assessmentId = assessment.id || `assessment_${index}`;

        Object.entries(assessment.marks || {}).forEach(
          ([studentId, studentResult]) => {
            const mark =
              studentResult?.mark !== undefined &&
              studentResult?.mark !== null &&
              studentResult?.mark !== ""
                ? Number(studentResult.mark)
                : null;

            const fullMarks = Number(assessment.fullMarks) || 0;

            result.push({
              key: `${batchId}_${assessmentId}_${studentId}`,
              batchId,
              batchName: data.batchName || "Unnamed batch",
              className: data.className || "—",
              assessmentId: String(assessmentId),
              assessmentKey: `${batchId}_${assessmentId}`,
              assessmentName: assessment.name || "Untitled assessment",
              category: assessment.category || "Other",
              date: assessment.date || assessment.createdAt,
              studentId,
              studentName: studentResult?.studentName || "Unnamed student",
              studentCode: studentResult?.studentCode || "",
              mark,
              fullMarks,
              percentage:
                mark !== null && fullMarks > 0
                  ? (mark / fullMarks) * 100
                  : null,
            });
          },
        );
      });
    });

    return result;
  }, [batches]);

  const assessmentOptions = useMemo(() => {
    const options = [];

    batches.forEach((batch) => {
      const data = batch.data || {};
      const batchId = batch.id || batch._id;

      if (batchFilter !== "all" && batchId !== batchFilter) return;

      (data.results || []).forEach((assessment, index) => {
        const id = assessment.id || `assessment_${index}`;

        options.push({
          id: `${batchId}_${id}`,
          name: `${assessment.name || "Untitled"} · ${data.batchName}`,
        });
      });
    });

    return options;
  }, [batches, batchFilter]);

  const categoryOptions = useMemo(
    () => [...new Set(rows.map((r) => r.category))].sort(),
    [rows],
  );

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    return rows.filter((row) => {
      if (classFilter !== "all" && row.className !== classFilter) return false;
      if (batchFilter !== "all" && row.batchId !== batchFilter) return false;
      if (assessmentFilter !== "all" && row.assessmentKey !== assessmentFilter)
        return false;
      if (categoryFilter !== "all" && row.category !== categoryFilter)
        return false;

      if (
        query &&
        ![
          row.studentName,
          row.studentCode,
          row.studentId,
          row.batchName,
          row.className,
          row.assessmentName,
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(query),
        )
      ) {
        return false;
      }

      return true;
    });
  }, [
    rows,
    search,
    classFilter,
    batchFilter,
    assessmentFilter,
    categoryFilter,
  ]);

  const studentRows = useMemo(() => {
    const grouped = new Map();

    filteredRows.forEach((row) => {
      const key = `${row.batchId}_${row.studentId}`;

      if (!grouped.has(key)) {
        grouped.set(key, {
          ...row,
          key,
          totalMark: 0,
          totalFullMarks: 0,
          markedCount: 0,
          assessmentCount: 0,
        });
      }

      const item = grouped.get(key);
      item.assessmentCount += 1;

      if (row.mark !== null) {
        item.totalMark += row.mark;
        item.totalFullMarks += row.fullMarks;
        item.markedCount += 1;
      }
    });

    return [...grouped.values()].map((row) => ({
      ...row,
      percentage: row.totalFullMarks
        ? (row.totalMark / row.totalFullMarks) * 100
        : null,
    }));
  }, [filteredRows]);

  const summary = useMemo(() => {
    const students = new Set(filteredRows.map((r) => r.studentId));
    const assessments = new Set(filteredRows.map((r) => r.assessmentKey));
    const marked = filteredRows.filter((r) => r.mark !== null);

    return {
      students: students.size,
      assessments: assessments.size,
      average: marked.length
        ? marked.reduce((sum, r) => sum + r.percentage, 0) / marked.length
        : null,
      records: filteredRows.length,
    };
  }, [filteredRows]);

  const clearFilters = () => {
    setSearch("");
    setClassFilter("all");
    setBatchFilter("all");
    setAssessmentFilter("all");
    setCategoryFilter("all");
  };

  if (loading) {
    return <div className="p-6 text-sm text-gray-500">Loading results...</div>;
  }

  if (error) {
    return (
      <div className="p-6 text-sm text-red-600">
        Failed to load batch results.
        <button onClick={() => refresh?.()} className="ml-3 underline">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Results</h2>
          <p className="mt-1 text-sm text-gray-500">
            View assessments and student results across batches.
          </p>
        </div>

        <button
          onClick={() => refresh?.()}
          className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard
          icon={<Users size={18} />}
          label="Students"
          value={summary.students}
        />
        <SummaryCard
          icon={<ClipboardList size={18} />}
          label="Assessments"
          value={summary.assessments}
        />
        <SummaryCard
          icon={<TrendingUp size={18} />}
          label="Average"
          value={
            summary.average === null ? "—" : `${summary.average.toFixed(1)}%`
          }
        />
        <SummaryCard
          icon={<ClipboardList size={18} />}
          label="Result records"
          value={summary.records}
        />
      </div>

      <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, ID, batch or assessment..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-gray-500"
            />
          </div>

          <div className="inline-flex w-fit rounded-lg bg-gray-100 p-1">
            <button
              onClick={() => setView("assessment")}
              className={`rounded-md px-3 py-1.5 text-sm ${
                view === "assessment"
                  ? "bg-white font-medium shadow-sm"
                  : "text-gray-600"
              }`}
            >
              Assessment-wise
            </button>
            <button
              onClick={() => setView("student")}
              className={`rounded-md px-3 py-1.5 text-sm ${
                view === "student"
                  ? "bg-white font-medium shadow-sm"
                  : "text-gray-600"
              }`}
            >
              Student-wise
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <FilterSelect
            label="Class"
            value={classFilter}
            onChange={(value) => {
              setClassFilter(value);
              setBatchFilter("all");
              setAssessmentFilter("all");
            }}
          >
            <option value="all">All classes</option>
            {classOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            label="Batch"
            value={batchFilter}
            onChange={(value) => {
              setBatchFilter(value);
              setAssessmentFilter("all");
            }}
          >
            <option value="all">All batches</option>
            {batchOptions
              .filter(
                (b) => classFilter === "all" || b.className === classFilter,
              )
              .map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
          </FilterSelect>

          <FilterSelect
            label="Assessment"
            value={assessmentFilter}
            onChange={setAssessmentFilter}
          >
            <option value="all">All assessments</option>
            {assessmentOptions.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            label="Category"
            value={categoryFilter}
            onChange={setCategoryFilter}
          >
            <option value="all">All categories</option>
            {categoryOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </FilterSelect>

          <div className="flex items-end">
            <button
              onClick={clearFilters}
              className="w-full rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
            >
              Clear filters
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-gray-200">
          {view === "assessment" ? (
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Student ID</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Batch</th>
                  <th className="px-4 py-3">Assessment</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Marks</th>
                  <th className="px-4 py-3 text-right">Percentage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredRows.map((row) => (
                  <tr key={row.key} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{row.studentName}</td>
                    <td
                      className="px-4 py-3 text-gray-600"
                      title={row.studentId}
                    >
                      {row.studentCode || row.studentId}
                    </td>
                    <td className="px-4 py-3">{row.className}</td>
                    <td className="px-4 py-3">{row.batchName}</td>
                    <td className="px-4 py-3">{row.assessmentName}</td>
                    <td className="px-4 py-3">{row.category}</td>
                    <td className="px-4 py-3 font-medium tabular-nums">
                      {row.mark === null
                        ? "—"
                        : `${row.mark} / ${row.fullMarks}`}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {row.percentage === null
                        ? "—"
                        : `${row.percentage.toFixed(1)}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Student ID</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Batch</th>
                  <th className="px-4 py-3 text-right">Assessments</th>
                  <th className="px-4 py-3 text-right">Total marks</th>
                  <th className="px-4 py-3 text-right">Overall %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {studentRows.map((row) => (
                  <tr key={row.key} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{row.studentName}</td>
                    <td
                      className="px-4 py-3 text-gray-600"
                      title={row.studentId}
                    >
                      {row.studentCode || row.studentId}
                    </td>
                    <td className="px-4 py-3">{row.className}</td>
                    <td className="px-4 py-3">{row.batchName}</td>
                    <td className="px-4 py-3 text-right">
                      {row.markedCount} / {row.assessmentCount}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {row.totalMark} / {row.totalFullMarks || "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums">
                      {row.percentage === null
                        ? "—"
                        : `${row.percentage.toFixed(1)}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {(view === "assessment"
            ? filteredRows.length
            : studentRows.length) === 0 && (
            <div className="px-4 py-12 text-center text-sm text-gray-500">
              No results found.
            </div>
          )}
        </div>

        <p className="text-xs text-gray-500">
          Showing{" "}
          {view === "assessment" ? filteredRows.length : studentRows.length}{" "}
          {view === "assessment" ? "result records" : "students"}.
        </p>
      </div>
    </div>
  );
};

const SummaryCard = ({ icon, label, value }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-4">
    <div className="flex items-center gap-2 text-gray-500">
      {icon}
      <span className="text-xs font-medium">{label}</span>
    </div>
    <div className="mt-2 text-2xl font-semibold tabular-nums text-gray-900">
      {value}
    </div>
  </div>
);

const FilterSelect = ({ label, value, onChange, children }) => (
  <div>
    <label className="mb-1 block text-xs font-medium text-gray-600">
      {label}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-gray-500"
    >
      {children}
    </select>
  </div>
);

export default Results;
