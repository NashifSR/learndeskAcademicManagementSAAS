"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";

import useAssets from "@/API/useAssets";

import {
  Layers,
  Plus,
  Search,
  Users,
  GraduationCap,
  BookOpen,
  User,
  CalendarDays,
  Clock,
  Filter,
  X,
  ChevronRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

// ============================================================
// CONSTANTS & HELPERS
// ============================================================

const CREATE_BATCH_PATH = "/dashboard/1.academymanagement/admissions/create";
const MANAGE_BATCH_BASE_PATH = "/dashboard/1.academymanagement/admissions";

const INACTIVE_ENROLLMENT_STATUSES = new Set([
  "withdrawn",
  "completed",
  "transferred",
  "promoted",
  "inactive",
  "cancelled",
  "canceled",
  "rejected",
]);

const getData = (asset) => {
  if (!asset || typeof asset !== "object") return {};

  if (
    asset.data &&
    typeof asset.data === "object" &&
    !Array.isArray(asset.data)
  ) {
    return asset.data;
  }

  return asset;
};

const getId = (asset) => {
  const rawId = asset?.id ?? asset?._id ?? "";
  return rawId ? String(rawId).trim() : "";
};

const normalizeText = (value) => {
  if (value === null || value === undefined) return "";

  if (typeof value === "object") {
    return String(
      value.label ?? value.name ?? value.value ?? ""
    ).trim();
  }

  return String(value).trim();
};

const normalizeKey = (value) =>
  normalizeText(value).toLowerCase();

const getYear = (batch) => {
  const data = getData(batch);

  if (data.academicYear) {
    return normalizeText(data.academicYear);
  }

  if (data.startDate) {
    const date = new Date(data.startDate);

    if (!Number.isNaN(date.getTime())) {
      return String(date.getFullYear());
    }
  }

  return "";
};

const getBatchStatus = (batch) =>
  normalizeKey(getData(batch).status) || "unknown";

const getBatchClass = (batch) => {
  const data = getData(batch);

  return (
    normalizeText(data.className) ||
    normalizeText(data.classTitle) ||
    "Unassigned class"
  );
};

const getTeacherName = (batch, staffById) => {
  const data = getData(batch);

  const directName =
    normalizeText(data.instructorName) ||
    normalizeText(data.instructor);

  if (directName) return directName;

  const instructorId = normalizeText(data.instructorId);

  if (instructorId) {
    const staff = staffById.get(instructorId);

    if (staff) {
      const staffData = getData(staff);

      return (
        normalizeText(staffData.fullName) ||
        normalizeText(staffData.name) ||
        "Unknown teacher"
      );
    }
  }

  return "";
};

const getCapacity = (batch) => {
  const value = Number(getData(batch).capacity);

  return Number.isFinite(value) && value > 0
    ? value
    : null;
};

const getDateLabel = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return normalizeText(value) || "—";
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const isCurrentEnrollment = (enrollment) => {
  const status = normalizeKey(getData(enrollment).status);

  return !INACTIVE_ENROLLMENT_STATUSES.has(status);
};

const getStatusStyle = (status) => {
  switch (status) {
    case "running":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";

    case "open":
      return "bg-blue-50 text-blue-700 ring-blue-200";

    case "completed":
      return "bg-violet-50 text-violet-700 ring-violet-200";

    case "closed":
      return "bg-zinc-100 text-zinc-600 ring-zinc-200";

    default:
      return "bg-amber-50 text-amber-700 ring-amber-200";
  }
};

const toTitleCase = (value) =>
  value
    ? value.charAt(0).toUpperCase() + value.slice(1)
    : "";

const uniqueKeyedOptions = (items) => {
  const map = new Map();

  items.forEach((raw) => {
    const label = normalizeText(raw);
    const key = normalizeKey(label);

    if (key && !map.has(key)) {
      map.set(key, { value: key, label });
    }
  });

  return [...map.values()].sort((a, b) =>
    a.label.localeCompare(b.label)
  );
};

const uniqueCaseInsensitiveStrings = (values) => {
  const map = new Map();

  values.forEach((raw) => {
    const label = normalizeText(raw);
    const key = normalizeKey(label);

    if (key && !map.has(key)) {
      map.set(key, label);
    }
  });

  return [...map.values()].sort((a, b) =>
    a.localeCompare(b)
  );
};

// ============================================================
// SMALL COMPONENTS
// ============================================================

const FilterSelect = ({ id, label, value, onChange, options }) => (
  <div className="min-w-0 space-y-1.5">
    <label htmlFor={id} className="text-[11px] font-semibold text-zinc-500">
      {label}
    </label>

    <select
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-xs font-medium text-zinc-700 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-100"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </div>
);

const StatCard = ({ label, value, icon: Icon, description }) => (
  <div className="rounded-xl border border-zinc-200 bg-white p-4">
    <div className="flex items-center justify-between">
      <p className="text-xs font-medium text-zinc-500">
        {label}
      </p>

      <div className="rounded-lg bg-zinc-100 p-2 text-zinc-600">
        <Icon size={16} />
      </div>
    </div>

    <p className="mt-3 text-2xl font-bold tracking-tight text-zinc-950">
      {value}
    </p>

    {description && (
      <p className="mt-1 text-[11px] text-zinc-400">
        {description}
      </p>
    )}
  </div>
);

// ============================================================
// PAGE COMPONENT
// ============================================================

const Admissions = () => {
  // ----------------------------------------------------------
  // DATA
  // ----------------------------------------------------------

  const {
    assets: batches = [],
    loading: batchesLoading,
    error: batchesError,
    getAssets: refreshBatches,
  } = useAssets({
    type: "batches",
    sort: { createdAt: -1 },
    pagination: { page: 1, limit: 100 },
  });

  const {
    assets: admissions = [],
    loading: admissionsLoading,
    error: admissionsError,
    getAssets: refreshAdmissions,
  } = useAssets({
    type: "admissions",
    pagination: { page: 1, limit: 100 },
  });

  const {
    assets: staff = [],
    loading: staffLoading,
    error: staffError,
    getAssets: refreshStaff,
  } = useAssets({
    type: "staff",
    pagination: { page: 1, limit: 100 },
  });

  // ----------------------------------------------------------
  // FILTER STATE
  // ----------------------------------------------------------

  const [search, setSearch] = useState("");
  const [yearFilter, setYearFilter] = useState("all");
  const [classFilter, setClassFilter] = useState("all");
  const [teacherFilter, setTeacherFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState("all");
  const [scheduleFilter, setScheduleFilter] = useState("all");
  const [capacityFilter, setCapacityFilter] = useState("all");

  // ----------------------------------------------------------
  // STAFF LOOKUP
  // ----------------------------------------------------------

  const staffById = useMemo(() => {
    const map = new Map();

    staff.forEach((person) => {
      const id = getId(person);

      if (id) {
        map.set(id, person);
      }
    });

    return map;
  }, [staff]);

  // ----------------------------------------------------------
  // ENROLLMENT COUNTS
  // ----------------------------------------------------------

  const enrollmentCounts = useMemo(() => {
    const counts = new Map();

    admissions.forEach((enrollment) => {
      const data = getData(enrollment);
      const batchId = normalizeText(data.batchId);

      if (!batchId || !isCurrentEnrollment(enrollment)) {
        return;
      }

      counts.set(
        batchId,
        (counts.get(batchId) || 0) + 1
      );
    });

    return counts;
  }, [admissions]);

  // ----------------------------------------------------------
  // FILTER OPTIONS
  // ----------------------------------------------------------

  const filterOptions = useMemo(
    () => ({
      years: uniqueCaseInsensitiveStrings(
        batches.map(getYear)
      ),

      classes: uniqueCaseInsensitiveStrings(
        batches.map(getBatchClass)
      ),

      teachers: uniqueCaseInsensitiveStrings(
        batches.map((batch) =>
          getTeacherName(batch, staffById)
        )
      ),

      statuses: uniqueKeyedOptions(
        batches.map(getBatchStatus)
      ),

      modes: uniqueKeyedOptions(
        batches.map(
          (batch) => getData(batch).batchMode || "regular"
        )
      ),

      schedules: uniqueKeyedOptions(
        batches.map((batch) => getData(batch).schedule)
      ),
    }),
    [batches, staffById]
  );

  // ----------------------------------------------------------
  // ENRICHED BATCHES
  // ----------------------------------------------------------

  const enrichedBatches = useMemo(() => {
    return batches.map((batch, index) => {
      const data = getData(batch);

      // Actual database ID. Never use a generated fallback ID for navigation.
      const realId = getId(batch);

      // Fallback is only for React rendering.
      const id = realId || `batch-${index}`;

      const enrolled = realId
        ? enrollmentCounts.get(realId) || 0
        : 0;

      const capacity = getCapacity(batch);
      const teacher = getTeacherName(batch, staffById);

      const rawMode =
        normalizeText(data.batchMode) || "regular";

      const rawSchedule = normalizeText(data.schedule);

      return {
        ...batch,

        _view: {
          id,
          realId,

          batchName:
            normalizeText(data.batchName) || "Unnamed batch",

          batchCode:
            normalizeText(data.batchCode) || "—",

          className: getBatchClass(batch),

          teacher: teacher || "Not assigned",

          year: getYear(batch) || "Not specified",

          status: getBatchStatus(batch),

          startDate: data.startDate,
          endDate: data.endDate,

          schedule: rawSchedule || "—",
          scheduleKey: normalizeKey(rawSchedule),

          batchMode: rawMode,
          modeKey: normalizeKey(rawMode),

          capacity,
          enrolled,

          available:
            capacity !== null
              ? Math.max(capacity - enrolled, 0)
              : null,

          isFull:
            capacity !== null && enrolled >= capacity,

          searchText: [
            data.batchName,
            data.batchCode,
            data.className,
            data.classCode,
            data.instructorName,
            data.instructor,
            teacher,
            getYear(batch),
          ]
            .map(normalizeText)
            .filter(Boolean)
            .join(" ")
            .toLowerCase(),
        },
      };
    });
  }, [batches, enrollmentCounts, staffById]);

  // ----------------------------------------------------------
  // FILTERED BATCHES
  // ----------------------------------------------------------

  const filteredBatches = useMemo(() => {
    const query = normalizeKey(search);

    return enrichedBatches.filter((batch) => {
      const item = batch._view;

      if (
        query &&
        !item.searchText.includes(query)
      ) {
        return false;
      }

      if (
        yearFilter !== "all" &&
        normalizeKey(item.year) !== normalizeKey(yearFilter)
      ) {
        return false;
      }

      if (
        classFilter !== "all" &&
        normalizeKey(item.className) !== normalizeKey(classFilter)
      ) {
        return false;
      }

      if (
        teacherFilter === "__unassigned__" &&
        item.teacher !== "Not assigned"
      ) {
        return false;
      }

      if (
        teacherFilter !== "all" &&
        teacherFilter !== "__unassigned__" &&
        normalizeKey(item.teacher) !== normalizeKey(teacherFilter)
      ) {
        return false;
      }

      if (
        statusFilter !== "all" &&
        item.status !== statusFilter
      ) {
        return false;
      }

      if (
        modeFilter !== "all" &&
        item.modeKey !== modeFilter
      ) {
        return false;
      }

      if (
        scheduleFilter !== "all" &&
        item.scheduleKey !== scheduleFilter
      ) {
        return false;
      }

      if (
        capacityFilter === "available" &&
        (item.capacity === null || item.isFull)
      ) {
        return false;
      }

      if (
        capacityFilter === "full" &&
        !item.isFull
      ) {
        return false;
      }

      if (
        capacityFilter === "unknown" &&
        item.capacity !== null
      ) {
        return false;
      }

      return true;
    });
  }, [
    enrichedBatches,
    search,
    yearFilter,
    classFilter,
    teacherFilter,
    statusFilter,
    modeFilter,
    scheduleFilter,
    capacityFilter,
  ]);

  // ----------------------------------------------------------
  // STATISTICS
  // ----------------------------------------------------------

  const stats = useMemo(() => {
    const total = filteredBatches.length;

    const running = filteredBatches.filter(
      (batch) => batch._view.status === "running"
    ).length;

    const open = filteredBatches.filter(
      (batch) => batch._view.status === "open"
    ).length;

    const enrolled = filteredBatches.reduce(
      (sum, batch) => sum + batch._view.enrolled,
      0
    );

    return {
      total,
      running,
      open,
      enrolled,
    };
  }, [filteredBatches]);

  // ----------------------------------------------------------
  // ACTIONS
  // ----------------------------------------------------------

  const handleRefreshAll = () => {
    refreshBatches?.();
    refreshAdmissions?.();
    refreshStaff?.();
  };

  const clearFilters = () => {
    setSearch("");
    setYearFilter("all");
    setClassFilter("all");
    setTeacherFilter("all");
    setStatusFilter("all");
    setModeFilter("all");
    setScheduleFilter("all");
    setCapacityFilter("all");
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    yearFilter !== "all" ||
    classFilter !== "all" ||
    teacherFilter !== "all" ||
    statusFilter !== "all" ||
    modeFilter !== "all" ||
    scheduleFilter !== "all" ||
    capacityFilter !== "all";

  const loading =
    batchesLoading ||
    admissionsLoading ||
    staffLoading;

  const combinedError =
    batchesError ||
    admissionsError ||
    staffError;

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <div className="mx-auto min-h-screen max-w-7xl space-y-6 bg-zinc-50 p-4 sm:p-6">

      {/* HEADER */}

      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white">
            <Layers size={20} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
              Class Admission
            </h1>

            <p className="mt-1 text-xs text-zinc-500">
              Manage batches, assigned teachers and enrolled students.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRefreshAll}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-50 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            href={CREATE_BATCH_PATH}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-zinc-800"
          >
            <Plus size={15} />
            Create New Batch
          </Link>
        </div>
      </div>

      {/* ERROR */}

      {combinedError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
          />

          <div>
            <p className="text-sm font-semibold">
              {batchesError
                ? "Could not load batches"
                : "Some supporting records failed to load"}
            </p>

            <p className="mt-1 text-xs">
              {combinedError?.message ||
                "Enrollment counts or teacher names may be incomplete. Refresh and try again."}
            </p>
          </div>
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Total Batches"
          value={stats.total}
          icon={Layers}
          description="Matching current filters"
        />

        <StatCard
          label="Running"
          value={stats.running}
          icon={BookOpen}
          description="Currently running batches"
        />

        <StatCard
          label="Open for Admission"
          value={stats.open}
          icon={GraduationCap}
          description="Accepting new students"
        />

        <StatCard
          label="Enrolled Students"
          value={stats.enrolled}
          icon={Users}
          description="Across matching batches"
        />
      </div>

      {/* FILTER PANEL */}

      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-zinc-500" />

            <h2 className="text-sm font-bold text-zinc-900">
              Filters
            </h2>

            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-500">
              {filteredBatches.length} results
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 transition hover:text-red-600"
            >
              <X size={13} />
              Clear filters
            </button>
          )}
        </div>

        {/* SEARCH */}

        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search batch name, code, class or teacher..."
            className="w-full rounded-lg border border-zinc-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none transition placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-100"
          />
        </div>

        {/* FILTER GRID */}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <FilterSelect
            id="filter-year"
            label="Academic Year"
            value={yearFilter}
            onChange={setYearFilter}
            options={[
              { label: "All years", value: "all" },
              ...filterOptions.years.map((year) => ({
                label: year,
                value: year,
              })),
            ]}
          />

          <FilterSelect
            id="filter-class"
            label="Class"
            value={classFilter}
            onChange={setClassFilter}
            options={[
              { label: "All classes", value: "all" },
              ...filterOptions.classes.map((name) => ({
                label: name,
                value: name,
              })),
            ]}
          />

          <FilterSelect
            id="filter-teacher"
            label="Assigned Teacher"
            value={teacherFilter}
            onChange={setTeacherFilter}
            options={[
              { label: "All teachers", value: "all" },
              {
                label: "Unassigned teachers",
                value: "__unassigned__",
              },
              ...filterOptions.teachers.map((name) => ({
                label: name,
                value: name,
              })),
            ]}
          />

          <FilterSelect
            id="filter-status"
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: "All statuses", value: "all" },
              ...filterOptions.statuses.map((opt) => ({
                label: toTitleCase(opt.label),
                value: opt.value,
              })),
            ]}
          />

          <FilterSelect
            id="filter-type"
            label="Batch Type"
            value={modeFilter}
            onChange={setModeFilter}
            options={[
              { label: "All types", value: "all" },
              ...filterOptions.modes.map((opt) => ({
                label: toTitleCase(opt.label),
                value: opt.value,
              })),
            ]}
          />

          <FilterSelect
            id="filter-schedule"
            label="Class Schedule"
            value={scheduleFilter}
            onChange={setScheduleFilter}
            options={[
              { label: "All schedules", value: "all" },
              ...filterOptions.schedules,
            ]}
          />

          <FilterSelect
            id="filter-capacity"
            label="Capacity"
            value={capacityFilter}
            onChange={setCapacityFilter}
            options={[
              { label: "All capacities", value: "all" },
              {
                label: "Has available seats",
                value: "available",
              },
              {
                label: "Full batches",
                value: "full",
              },
              {
                label: "Capacity not specified",
                value: "unknown",
              },
            ]}
          />
        </div>
      </div>

      {/* BATCH TABLE */}

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-bold text-zinc-900">
              Class Batches
            </h2>

            <p className="mt-1 text-[11px] text-zinc-500">
              Showing {filteredBatches.length} of {batches.length} loaded batches
            </p>
          </div>
        </div>

        {loading && batches.length === 0 ? (
          <div className="flex items-center justify-center gap-2 p-12 text-xs text-zinc-500">
            <RefreshCw
              size={16}
              className="animate-spin"
            />
            Loading batch information...
          </div>
        ) : filteredBatches.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <div className="mb-3 rounded-xl bg-zinc-100 p-3 text-zinc-500">
              <Layers size={24} />
            </div>

            <h3 className="text-sm font-bold text-zinc-800">
              No batches found
            </h3>

            <p className="mt-1 max-w-sm text-xs text-zinc-500">
              {batches.length === 0
                ? "You haven't created any batches yet."
                : "Try changing your filters or search terms."}
            </p>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-lg border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Clear filters
              </button>
            ) : (
              <Link
                href={CREATE_BATCH_PATH}
                className="mt-4 inline-flex items-center rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                Create your first batch
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-zinc-50">
                <tr className="border-b border-zinc-200">
                  {[
                    "Batch",
                    "Class",
                    "Academic Year",
                    "Teacher",
                    "Students",
                    "Schedule",
                    "Start Date",
                    "Status",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-zinc-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-100">
                {filteredBatches.map((batch) => {
                  const item = batch._view;

                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-zinc-50/70"
                    >
                      <td className="px-4 py-4">
                        <p className="text-xs font-bold text-zinc-900">
                          {item.batchName}
                        </p>

                        <p className="mt-1 text-[10px] text-zinc-400">
                          {item.batchCode}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <GraduationCap
                            size={15}
                            className="text-zinc-400"
                          />

                          <span className="text-xs font-medium text-zinc-700">
                            {item.className}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span className="text-xs text-zinc-700">
                          {item.year}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <User
                            size={14}
                            className="text-zinc-400"
                          />

                          <span
                            className={`text-xs ${
                              item.teacher === "Not assigned"
                                ? "italic text-zinc-400"
                                : "font-medium text-zinc-700"
                            }`}
                          >
                            {item.teacher}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <Users
                            size={14}
                            className="text-zinc-400"
                          />

                          <div>
                            <p className="text-xs font-semibold text-zinc-800">
                              {item.enrolled}
                              {item.capacity !== null
                                ? ` / ${item.capacity}`
                                : ""}
                            </p>

                            {item.capacity !== null && (
                              <p className={`mt-0.5 text-[10px] ${item.isFull ? "font-medium text-amber-600" : "text-zinc-400"}`}>
                                {item.isFull ? "Full" : `${item.available} seats left`}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <Clock
                            size={14}
                            className="shrink-0 text-zinc-400"
                          />

                          <span
                            title={item.schedule}
                            className="max-w-[150px] truncate text-xs text-zinc-600"
                          >
                            {item.schedule}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <CalendarDays
                            size={14}
                            className="text-zinc-400"
                          />

                          <span className="whitespace-nowrap text-xs text-zinc-600">
                            {getDateLabel(item.startDate)}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ring-1 ring-inset ${getStatusStyle(item.status)}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      {/* ACTION */}

                      <td className="px-4 py-4">
                        {item.realId ? (
                          <Link
                            href={`${MANAGE_BATCH_BASE_PATH}/${encodeURIComponent(item.realId)}`}
                            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-zinc-950 px-3 py-2 text-[10px] font-semibold text-white transition hover:bg-zinc-700"
                          >
                            Manage Students
                            <ChevronRight size={13} />
                          </Link>
                        ) : (
                          <span className="inline-flex items-center rounded-lg bg-zinc-100 px-3 py-2 text-[10px] font-semibold text-zinc-400">
                            Unavailable
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* FOOTNOTE */}

      <p className="text-[10px] text-zinc-400">
        Filters and statistics are calculated from the records currently loaded.
        Enrollment totals exclude historical enrollment statuses such as promoted,
        transferred, completed and withdrawn.
      </p>
    </div>
  );
};

export default Admissions;