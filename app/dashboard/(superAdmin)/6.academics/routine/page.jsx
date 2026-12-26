
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import useAssets from "@/API/useAssets";
import {
  CalendarDays,
  Plus,
  Trash2,
  BookOpen,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const DAYS = [
  { label: "Sunday", value: "sunday" },
  { label: "Monday", value: "monday" },
  { label: "Tuesday", value: "tuesday" },
  { label: "Wednesday", value: "wednesday" },
  { label: "Thursday", value: "thursday" },
  { label: "Friday", value: "friday" },
  { label: "Saturday", value: "saturday" },
];

const DEFAULT_PERIODS = [
  { id: "1", start: "08:00", end: "08:45" },
  { id: "2", start: "08:45", end: "09:30" },
  { id: "3", start: "09:30", end: "10:15" },
  { id: "4", start: "10:15", end: "11:00" },
  { id: "5", start: "11:00", end: "11:45" },
  { id: "6", start: "11:45", end: "12:30" },
];

const getId = (item) => String(item?.id || item?._id || "");
const getData = (item) => item?.data || {};

const getRelationId = (value) => {
  if (!value) return "";

  if (typeof value === "object") {
    return String(value.id || value._id || "");
  }

  return String(value);
};

const normalizeSubjects = (subjects) => {
  if (!Array.isArray(subjects)) return [];

  return subjects
    .map((subject) => {
      if (typeof subject === "string") {
        return { name: subject, code: "" };
      }

      if (subject && typeof subject === "object") {
        return {
          name: subject.name || subject.label || subject.title || "",
          code: subject.code || "",
          type: subject.type || "compulsory",
        };
      }

      return null;
    })
    .filter((subject) => subject?.name);
};

const createDayRoutine = () => ({
  periods: DEFAULT_PERIODS.map((period) => ({ ...period })),
  entries: {},
});

const createInitialRoutine = () =>
  Object.fromEntries(
    DAYS.map((day) => [day.value, createDayRoutine()]),
  );

const normalizeRoutine = (savedRoutine) => {
  const defaults = createInitialRoutine();

  if (!savedRoutine || typeof savedRoutine !== "object") {
    return defaults;
  }

  DAYS.forEach(({ value }) => {
    const savedDay = savedRoutine[value];

    if (!savedDay || typeof savedDay !== "object") return;

    defaults[value] = {
      periods: Array.isArray(savedDay.periods)
        ? savedDay.periods
        : defaults[value].periods,
      entries:
        savedDay.entries &&
        typeof savedDay.entries === "object"
          ? savedDay.entries
          : {},
    };
  });

  return defaults;
};

const toMinutes = (time) => {
  if (!time) return 0;

  const [hours, minutes] = time.split(":").map(Number);

  return hours * 60 + minutes;
};

const periodsOverlap = (first, second) =>
  toMinutes(first.start) < toMinutes(second.end) &&
  toMinutes(second.start) < toMinutes(first.end);

const Routine = () => {
  // ASSETS

  const {
    assets: batches = [],
    loading: batchesLoading,
  } = useAssets({
    type: "batches",
    pagination: { page: 1, limit: 500 },
  });

  const {
    assets: classes = [],
    loading: classesLoading,
  } = useAssets({
    type: "class",
    pagination: { page: 1, limit: 500 },
  });

  const {
    assets: staff = [],
    loading: staffLoading,
  } = useAssets({
    type: "staff",
    pagination: { page: 1, limit: 500 },
  });

  // ROUTINE ASSET

  const {
    loading: routineHookLoading,
    getAssets: getRoutineAssets,
    createAsset,
    updateAsset,
  } = useAssets({
    type: "class_routine",
    autoFetch: false,
    sort: { createdAt: -1 },
    pagination: { page: 1, limit: 100 },
  });

  // STATE

  const [routineTitle, setRoutineTitle] = useState(
    "Institute Class Routine",
  );

  const [routine, setRoutine] = useState(createInitialRoutine);

  const [expandedDays, setExpandedDays] = useState(
    Object.fromEntries(
      DAYS.map((day, index) => [day.value, index === 0]),
    ),
  );

  const [editingCell, setEditingCell] = useState(null);

  const [savedAsset, setSavedAsset] = useState(null);
  const [routineLoading, setRoutineLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const routineLoadStarted = useRef(false);

  // LOAD SAVED ROUTINE

  useEffect(() => {
    if (routineHookLoading || routineLoadStarted.current) return;

    routineLoadStarted.current = true;

    const loadRoutine = async () => {
      try {
        const savedAssets = await getRoutineAssets();

        const existingAsset = savedAssets?.[0] || null;

        if (existingAsset) {
          const data = getData(existingAsset);

          setSavedAsset(existingAsset);
          setRoutineTitle(
            data.title || "Institute Class Routine",
          );
          setRoutine(normalizeRoutine(data.routine));
        }
      } catch (error) {
        console.error("ROUTINE LOAD ERROR:", error);
        setSaveError(
          error?.response?.data?.message ||
            error?.message ||
            "Could not load the saved routine.",
        );
      } finally {
        setRoutineLoading(false);
      }
    };

    loadRoutine();
  }, [routineHookLoading, getRoutineAssets]);

  // DERIVED DATA

  const availableBatches = useMemo(
    () =>
      batches.filter((batch) => {
        const status = getData(batch).status;

        return status !== "closed" && status !== "completed";
      }),
    [batches],
  );

  const activeStaff = useMemo(
    () =>
      staff.filter(
        (member) =>
          getData(member).employmentStatus === "active",
      ),
    [staff],
  );

  const getBatchSubjects = (batchId) => {
    const batch = availableBatches.find(
      (item) => getId(item) === String(batchId),
    );

    if (!batch) return [];

    const classId = getRelationId(getData(batch).classId);

    const linkedClass = classes.find(
      (item) => getId(item) === classId,
    );

    return normalizeSubjects(getData(linkedClass).subjects);
  };

  const getBatchLabel = (batch) => {
    const data = getData(batch);

    const className = data.className || "Class";
    const batchName = data.batchName || "Unnamed Batch";
    const year = data.academicYear
      ? ` (${data.academicYear})`
      : "";

    return `${className} - ${batchName}${year}`;
  };

  const getStaffName = (teacherId) => {
    const teacher = activeStaff.find(
      (member) => getId(member) === String(teacherId),
    );

    return getData(teacher).fullName || "Unknown Teacher";
  };

  // DAY HELPERS

  const toggleDay = (day) => {
    setExpandedDays((current) => ({
      ...current,
      [day]: !current[day],
    }));
  };

  const updateDay = (day, callback) => {
    setRoutine((current) => ({
      ...current,
      [day]: callback(current[day]),
    }));

    setSaveMessage("");
  };

  // PERIOD HELPERS

  const addPeriod = (day) => {
    updateDay(day, (current) => {
      const lastPeriod =
        current.periods[current.periods.length - 1];

      const period = {
        id: `${Date.now()}_${Math.random()}`,
        start: lastPeriod?.end || "12:30",
        end: "13:15",
      };

      return {
        ...current,
        periods: [...current.periods, period],
      };
    });
  };

  const updatePeriod = (day, periodId, field, value) => {
    updateDay(day, (current) => ({
      ...current,
      periods: current.periods.map((period) =>
        period.id === periodId
          ? { ...period, [field]: value }
          : period,
      ),
    }));
  };

  const removePeriod = (day, periodId) => {
    updateDay(day, (current) => {
      const entries = { ...current.entries };

      Object.keys(entries).forEach((batchId) => {
        const batchEntries = { ...entries[batchId] };

        delete batchEntries[periodId];

        if (Object.keys(batchEntries).length) {
          entries[batchId] = batchEntries;
        } else {
          delete entries[batchId];
        }
      });

      return {
        ...current,
        periods: current.periods.filter(
          (period) => period.id !== periodId,
        ),
        entries,
      };
    });

    setEditingCell(null);
  };

  // CELL HELPERS

  const getCellEntry = (day, batchId, periodId) =>
    routine[day]?.entries?.[batchId]?.[periodId] || {
      subject: "",
      teacherId: "",
    };

  const updateCell = (
    day,
    batchId,
    periodId,
    field,
    value,
  ) => {
    updateDay(day, (current) => {
      const batchEntries = {
        ...(current.entries[batchId] || {}),
      };

      const existing = batchEntries[periodId] || {
        subject: "",
        teacherId: "",
      };

      const updatedEntry = {
        ...existing,
        [field]: value,
      };

      if (field === "subject" && !value) {
        updatedEntry.teacherId = "";
      }

      batchEntries[periodId] = updatedEntry;

      return {
        ...current,
        entries: {
          ...current.entries,
          [batchId]: batchEntries,
        },
      };
    });
  };

  const removeCellEntry = (day, batchId, periodId) => {
    updateDay(day, (current) => {
      const batchEntries = {
        ...(current.entries[batchId] || {}),
      };

      delete batchEntries[periodId];

      const entries = { ...current.entries };

      if (Object.keys(batchEntries).length) {
        entries[batchId] = batchEntries;
      } else {
        delete entries[batchId];
      }

      return { ...current, entries };
    });

    setEditingCell(null);
  };

  // TEACHER DOUBLE-BOOKING CHECK

  const isTeacherBusy = (
    day,
    teacherId,
    batchId,
    periodId,
  ) => {
    if (!teacherId) return false;

    const dayData = routine[day];

    const targetPeriod = dayData.periods.find(
      (period) => period.id === periodId,
    );

    if (!targetPeriod) return false;

    return Object.entries(dayData.entries).some(
      ([otherBatchId, assignments]) => {
        return Object.entries(assignments).some(
          ([otherPeriodId, assignment]) => {
            if (
              otherBatchId === batchId &&
              otherPeriodId === periodId
            ) {
              return false;
            }

            if (
              String(assignment.teacherId) !==
              String(teacherId)
            ) {
              return false;
            }

            const otherPeriod = dayData.periods.find(
              (period) => period.id === otherPeriodId,
            );

            return (
              otherPeriod &&
              periodsOverlap(targetPeriod, otherPeriod)
            );
          },
        );
      },
    );
  };

  // RESET

  const resetRoutine = () => {
    if (
      !window.confirm(
        "Clear the entire institute routine? Remember to save afterwards.",
      )
    ) {
      return;
    }

    setRoutine(createInitialRoutine());
    setEditingCell(null);
    setSaveMessage("");
  };

  // SAVE ROUTINE

  const handleSave = async () => {
    if (saving) return;

    setSaving(true);
    setSaveMessage("");
    setSaveError("");

    try {
      const payload = {
        type: "class_routine",
        business: "education",
        visibility: "private",
        data: {
          title: routineTitle.trim() || "Institute Class Routine",
          routine,
        },
      };

      let result;

      if (savedAsset) {
        result = await updateAsset(
          getId(savedAsset),
          payload,
        );
      } else {
        result = await createAsset(payload);
      }

      if (result) {
        setSavedAsset(result);
      }

      setSaveMessage(
        savedAsset
          ? "Routine updated successfully."
          : "Routine saved successfully.",
      );
    } catch (error) {
      console.error("ROUTINE SAVE ERROR:", error);

      setSaveError(
        error?.response?.data?.message ||
          error?.message ||
          "Could not save the routine.",
      );
    } finally {
      setSaving(false);
    }
  };

  // COUNTS

  const totalEntries = Object.values(routine).reduce(
    (total, dayData) =>
      total +
      Object.values(dayData.entries).reduce(
        (dayTotal, batchEntries) =>
          dayTotal +
          Object.values(batchEntries).filter(
            (entry) => entry.subject && entry.teacherId,
          ).length,
        0,
      ),
    0,
  );

  // LOADING

  if (
    batchesLoading ||
    classesLoading ||
    staffLoading ||
    routineLoading
  ) {
    return (
      <div className="flex min-h-96 items-center justify-center gap-2 text-sm text-brand-muted">
        <Loader2 size={18} className="animate-spin" />
        Loading routine data...
      </div>
    );
  }

  // PAGE

  return (
    <div className="mx-auto min-h-screen max-w-[1600px] space-y-4 bg-brand-bg p-3 sm:p-4">
      {/* HEADER */}

      <div className="rounded-xl border border-brand-border bg-brand-card p-4 shadow-sm">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-dark text-white">
              <CalendarDays size={19} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-brand-dark">
                Institute Class Routine
              </h1>

              <p className="mt-1 text-[11px] text-brand-muted">
                Manage the weekly timetable for all batches.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-lg bg-brand-bg px-3 py-2 text-[11px] font-semibold text-brand-dark">
              {totalEntries} Scheduled Classes
            </div>

            <button
              type="button"
              onClick={resetRoutine}
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border px-3 py-2 text-[11px] font-semibold text-brand-muted hover:bg-brand-bg"
            >
              <RotateCcw size={13} />
              Reset All
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-dark px-4 py-2 text-[11px] font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Save size={14} />
              )}

              {saving
                ? "Saving..."
                : savedAsset
                  ? "Update Routine"
                  : "Save Routine"}
            </button>
          </div>
        </div>

        {/* SAVE STATUS */}

        {(saveMessage || saveError) && (
          <div
            className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${
              saveError
                ? "bg-red-50 text-red-700"
                : "bg-green-50 text-green-700"
            }`}
          >
            {saveError ? (
              <AlertCircle size={14} />
            ) : (
              <CheckCircle2 size={14} />
            )}

            {saveError || saveMessage}
          </div>
        )}
      </div>

      {/* ROUTINE TITLE */}

      <div className="rounded-xl border border-brand-border bg-brand-card p-4 shadow-sm">
        <label className="mb-1.5 block text-[11px] font-semibold text-brand-dark">
          Routine Title
        </label>

        <input
          value={routineTitle}
          onChange={(e) => {
            setRoutineTitle(e.target.value);
            setSaveMessage("");
          }}
          placeholder="Enter routine title"
          className="w-full rounded-lg border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-dark outline-none focus:border-brand-dark"
        />
      </div>

      {/* EMPTY STATE */}

      {availableBatches.length === 0 ? (
        <div className="rounded-xl border border-brand-border bg-brand-card p-10 text-center">
          <BookOpen
            size={30}
            className="mx-auto mb-3 text-brand-muted"
          />

          <h2 className="text-sm font-semibold text-brand-dark">
            No batches available
          </h2>

          <p className="mt-1 text-xs text-brand-muted">
            Create batches before building the institute routine.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {DAYS.map((day) => {
            const dayData = routine[day.value];
            const periods = dayData.periods;
            const isExpanded = expandedDays[day.value];

            const dayTotal = Object.values(
              dayData.entries,
            ).reduce(
              (total, batchEntries) =>
                total +
                Object.values(batchEntries).filter(
                  (entry) =>
                    entry.subject && entry.teacherId,
                ).length,
              0,
            );

            return (
              <section
                key={day.value}
                className="overflow-hidden rounded-xl border border-brand-border bg-brand-card shadow-sm"
              >
                {/* DAY HEADER */}

                <button
                  type="button"
                  onClick={() => toggleDay(day.value)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-brand-bg/50"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-dark text-white">
                      <CalendarDays size={15} />
                    </div>

                    <div>
                      <h2 className="text-xs font-bold text-brand-dark">
                        {day.label}
                      </h2>

                      <p className="mt-0.5 text-[10px] text-brand-muted">
                        {availableBatches.length} batches ·{" "}
                        {periods.length} periods · {dayTotal} scheduled
                      </p>
                    </div>
                  </div>

                  {isExpanded ? (
                    <ChevronUp
                      size={16}
                      className="text-brand-muted"
                    />
                  ) : (
                    <ChevronDown
                      size={16}
                      className="text-brand-muted"
                    />
                  )}
                </button>

                {isExpanded && (
                  <>
                    {/* DAY TOOLBAR */}

                    <div className="flex flex-col justify-between gap-2 border-y border-brand-border px-3 py-2 sm:flex-row sm:items-center">
                      <div>
                        <h3 className="text-[11px] font-bold text-brand-dark">
                          {day.label} Routine
                        </h3>

                        <p className="mt-0.5 text-[10px] text-brand-muted">
                          Rows: batches · Columns: periods
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => addPeriod(day.value)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-md bg-brand-dark px-3 py-2 text-[10px] font-semibold text-white hover:opacity-90"
                      >
                        <Plus size={12} />
                        Add Period
                      </button>
                    </div>

                    {/* TABLE */}

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[982px] table-fixed border-collapse">
                        <thead>
                          <tr className="bg-brand-bg">
                            <th className="sticky left-0 z-10 w-[190px] border-b border-r border-brand-border bg-brand-bg px-2 py-2 text-left text-[10px] font-bold text-brand-dark">
                              Batch
                            </th>

                            {periods.map((period, index) => (
                              <th
                                key={period.id}
                                className="w-[132px] border-b border-r border-brand-border p-2 text-center"
                              >
                                <div className="flex flex-col items-center gap-1.5">
                                  <span className="text-[10px] font-bold text-brand-dark">
                                    Period {index + 1}
                                  </span>

                                  {/* VERTICAL TIME INPUTS */}

                                  <div className="flex flex-col items-center gap-1">
                                    <input
                                      type="time"
                                      value={period.start}
                                      onChange={(e) =>
                                        updatePeriod(
                                          day.value,
                                          period.id,
                                          "start",
                                          e.target.value,
                                        )
                                      }
                                      className="w-[90px] rounded border border-brand-border bg-brand-card px-1 py-1 text-[10px] text-brand-dark"
                                      title="Start time"
                                    />

                                    <span className="text-[9px] text-brand-muted">
                                      to
                                    </span>

                                    <input
                                      type="time"
                                      value={period.end}
                                      onChange={(e) =>
                                        updatePeriod(
                                          day.value,
                                          period.id,
                                          "end",
                                          e.target.value,
                                        )
                                      }
                                      className="w-[90px] rounded border border-brand-border bg-brand-card px-1 py-1 text-[10px] text-brand-dark"
                                      title="End time"
                                    />
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      removePeriod(
                                        day.value,
                                        period.id,
                                      )
                                    }
                                    className="inline-flex items-center gap-1 text-[9px] font-medium text-brand-muted hover:text-red-600"
                                    title="Remove period"
                                  >
                                    <Trash2 size={10} />
                                    Remove
                                  </button>
                                </div>
                              </th>
                            ))}
                          </tr>
                        </thead>

                        <tbody>
                          {availableBatches.map((batch) => {
                            const batchId = getId(batch);
                            const subjects =
                              getBatchSubjects(batchId);

                            return (
                              <tr key={batchId}>
                                {/* BATCH */}

                                <td className="sticky left-0 z-10 border-b border-r border-brand-border bg-brand-bg/90 px-2 py-2 align-middle">
                                  <p className="text-[10px] font-bold leading-tight text-brand-dark">
                                    {getBatchLabel(batch)}
                                  </p>

                                  <p className="mt-1 text-[9px] text-brand-muted">
                                    {subjects.length} subjects
                                  </p>
                                </td>

                                {/* PERIOD CELLS */}

                                {periods.map((period) => {
                                  const entry = getCellEntry(
                                    day.value,
                                    batchId,
                                    period.id,
                                  );

                                  const isEditing =
                                    editingCell?.day === day.value &&
                                    editingCell?.batchId === batchId &&
                                    editingCell?.periodId === period.id;

                                  const isAssigned =
                                    entry.subject && entry.teacherId;

                                  return (
                                    <td
                                      key={period.id}
                                      className="border-b border-r border-brand-border p-1 align-middle"
                                    >
                                      {isEditing ? (
                                        <div className="space-y-1.5 rounded-md border border-brand-dark/30 bg-brand-bg p-1.5">
                                          <select
                                            value={entry.subject}
                                            onChange={(e) =>
                                              updateCell(
                                                day.value,
                                                batchId,
                                                period.id,
                                                "subject",
                                                e.target.value,
                                              )
                                            }
                                            className="w-full rounded border border-brand-border bg-brand-card px-1 py-1.5 text-[10px] text-brand-dark"
                                          >
                                            <option value="">
                                              Select Subject
                                            </option>

                                            {subjects.map(
                                              (subject, index) => (
                                                <option
                                                  key={subject.code || index}
                                                  value={subject.name}
                                                >
                                                  {subject.name}
                                                </option>
                                              ),
                                            )}
                                          </select>

                                          <select
                                            value={entry.teacherId}
                                            onChange={(e) =>
                                              updateCell(
                                                day.value,
                                                batchId,
                                                period.id,
                                                "teacherId",
                                                e.target.value,
                                              )
                                            }
                                            disabled={!entry.subject}
                                            className="w-full rounded border border-brand-border bg-brand-card px-1 py-1.5 text-[10px] text-brand-dark disabled:opacity-50"
                                          >
                                            <option value="">
                                              Select Teacher
                                            </option>

                                            {activeStaff.map((member) => {
                                              const teacherId = getId(member);

                                              const busy = isTeacherBusy(
                                                day.value,
                                                teacherId,
                                                batchId,
                                                period.id,
                                              );

                                              return (
                                                <option
                                                  key={teacherId}
                                                  value={teacherId}
                                                  disabled={
                                                    busy &&
                                                    entry.teacherId !== teacherId
                                                  }
                                                >
                                                  {getData(member).fullName ||
                                                    "Unnamed Staff"}
                                                  {busy &&
                                                  entry.teacherId !== teacherId
                                                    ? " (Busy)"
                                                    : ""}
                                                </option>
                                              );
                                            })}
                                          </select>

                                          <div className="flex items-center justify-between gap-1">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                removeCellEntry(
                                                  day.value,
                                                  batchId,
                                                  period.id,
                                                )
                                              }
                                              className="text-[9px] font-semibold text-red-600 hover:underline"
                                            >
                                              Clear
                                            </button>

                                            <button
                                              type="button"
                                              onClick={() =>
                                                setEditingCell(null)
                                              }
                                              className="rounded bg-brand-dark px-2 py-1 text-[9px] font-semibold text-white"
                                            >
                                              Done
                                            </button>
                                          </div>
                                        </div>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setEditingCell({
                                              day: day.value,
                                              batchId,
                                              periodId: period.id,
                                            });
                                          }}
                                          className={`flex min-h-[56px] w-full flex-col items-center justify-center gap-0.5 rounded-md border p-1.5 text-center transition ${
                                            isAssigned
                                              ? "border-brand-dark/20 bg-brand-bg hover:border-brand-dark"
                                              : "border-dashed border-brand-border text-brand-muted hover:border-brand-dark hover:bg-brand-bg"
                                          }`}
                                        >
                                          {isAssigned ? (
                                            <>
                                              <span className="w-full truncate text-[10px] font-bold text-brand-dark">
                                                {entry.subject}
                                              </span>

                                              <span className="w-full truncate text-[9px] text-brand-muted">
                                                {getStaffName(entry.teacherId)}
                                              </span>
                                            </>
                                          ) : (
                                            <>
                                              <Plus size={12} />

                                              <span className="text-[9px]">
                                                Add Class
                                              </span>
                                            </>
                                          )}
                                        </button>
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* FOOTER */}

                    <div className="flex items-center justify-between border-t border-brand-border bg-brand-bg/50 px-3 py-2">
                      <p className="text-[10px] text-brand-muted">
                        {availableBatches.length} batches ·{" "}
                        {periods.length} periods
                      </p>

                      <p className="text-[10px] font-semibold text-brand-dark">
                        {dayTotal} scheduled classes
                      </p>
                    </div>
                  </>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Routine;
