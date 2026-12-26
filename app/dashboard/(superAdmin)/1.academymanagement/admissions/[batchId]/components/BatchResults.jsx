
"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Loader2,
  Save,
  X,
  ClipboardList,
} from "lucide-react";
import useAssets from "@/API/useAssets";

const TERMINAL_ENROLLMENT_STATUSES = [
  "completed",
  "withdrawn",
  "transferred",
  "cancelled",
  "canceled",
  "promoted",
];

const getId = (record) =>
  String(
    record?.id ||
      record?._id ||
      record?.data?.id ||
      record?.data?._id ||
      ""
  );

const getStatus = (record) =>
  String(record?.data?.status || "active").toLowerCase().trim();

const getStudentName = (student) => {
  const data = student?.data || {};

  return (
    data.studentNameEn ||
    data.studentNameBn ||
    data.studentName ||
    data.fullName ||
    data.name ||
    [data.firstName, data.lastName].filter(Boolean).join(" ") ||
    "Unnamed Student"
  );
};

const getStudentCode = (student) => {
  const data = student?.data || {};

  return (
    data.serialNumber ||
    data.studentCode ||
    data.studentId ||
    data.code ||
    ""
  );
};

const createAssessmentId = () =>
  `assessment_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

// Normalize older assessment formats into the current nested marks structure.
const normalizeAssessment = (assessment) => {
  const marks = {};

  if (assessment?.marks && typeof assessment.marks === "object") {
    Object.entries(assessment.marks).forEach(([studentId, value]) => {
      if (value && typeof value === "object") {
        marks[studentId] = {
          studentName: value.studentName || "",
          studentCode: value.studentCode || "",
          mark: value.mark ?? value.marksObtained ?? "",
          remarks: value.remarks || "",
          recordedAt: value.recordedAt || null,
        };
      } else {
        marks[studentId] = {
          studentName: "",
          studentCode: "",
          mark: value ?? "",
          remarks: "",
          recordedAt: null,
        };
      }
    });
  }

  // Support the previous array-based results structure.
  if (Array.isArray(assessment?.results)) {
    assessment.results.forEach((result) => {
      const studentId = String(result?.studentId || "");

      if (!studentId) return;

      marks[studentId] = {
        studentName: result.studentName || "",
        studentCode: result.studentCode || "",
        mark: result.marksObtained ?? "",
        remarks: result.remarks || "",
        recordedAt: result.recordedAt || null,
      };
    });
  }

  const { results: oldResults, ...assessmentData } = assessment || {};

  return {
    ...assessmentData,
    marks,
  };
};

const BatchResults = ({ batch, onUpdateBatch }) => {
  const batchId = getId(batch);
  const batchData = batch?.data || {};
  const batchName = batchData.batchName || batchData.name || "this batch";

  const {
    assets: students = [],
    loading: studentsLoading,
    error: studentsError,
  } = useAssets({
    type: "student",
    pagination: { page: 1, limit: 1000 },
  });

  const {
    assets: allEnrollments = [],
    loading: enrollmentsLoading,
    error: enrollmentsError,
  } = useAssets({
    type: "admissions",
    pagination: { page: 1, limit: 1000 },
  });

  const [showAddAssessment, setShowAddAssessment] = useState(false);

  const [assessmentForm, setAssessmentForm] = useState({
    name: "",
    fullMarks: "",
    date: "",
    category: "Class Test",
  });

  const [savingAssessment, setSavingAssessment] = useState(false);
  const [savingAllMarks, setSavingAllMarks] = useState(false);
  const [markInputs, setMarkInputs] = useState({});
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Find active students enrolled in this batch.
  const enrolledStudents = useMemo(() => {
    if (!batchId) return [];

    const studentMap = new Map(
      students.map((student) => [getId(student), student])
    );

    const enrollmentMap = new Map();

    allEnrollments.forEach((enrollment) => {
      const data = enrollment?.data || {};
      const studentId = String(data.studentId || "");

      if (
        String(data.batchId) !== batchId ||
        TERMINAL_ENROLLMENT_STATUSES.includes(getStatus(enrollment))
      ) {
        return;
      }

      const student = studentMap.get(studentId);

      if (student && !enrollmentMap.has(studentId)) {
        enrollmentMap.set(studentId, { student, enrollment });
      }
    });

    return Array.from(enrollmentMap.values()).sort((a, b) =>
      getStudentName(a.student).localeCompare(getStudentName(b.student))
    );
  }, [batchId, students, allEnrollments]);

  // Prefer the new results field, falling back to old assessments.
  const assessments = useMemo(() => {
    const storedResults = Array.isArray(batchData.results)
      ? batchData.results
      : Array.isArray(batchData.assessments)
        ? batchData.assessments
        : [];

    return storedResults.map(normalizeAssessment);
  }, [batchData.results, batchData.assessments]);

  // Get one student's saved mark entry for one assessment.
  const getStudentMarkEntry = (studentId, assessment) => {
    const entry = assessment?.marks?.[studentId];

    if (entry === undefined || entry === null) return null;

    if (typeof entry !== "object") {
      return {
        mark: entry,
        remarks: "",
        recordedAt: null,
      };
    }

    return entry;
  };

  // Input value can include unsaved changes.
  const getMarkValue = (studentId, assessment) => {
    const key = `${studentId}_${assessment.id}`;

    if (Object.prototype.hasOwnProperty.call(markInputs, key)) {
      return markInputs[key];
    }

    return getStudentMarkEntry(studentId, assessment)?.mark ?? "";
  };

  // Totals must use saved values only.
  const getSavedMarkValue = (studentId, assessment) => {
    const value = getStudentMarkEntry(studentId, assessment)?.mark;

    if (value === "" || value === null || value === undefined) {
      return null;
    }

    const numericValue = Number(value);

    return Number.isFinite(numericValue) ? numericValue : null;
  };

  // Save the complete updated batch data.
  const persistResults = async (updatedResults) => {
    if (!onUpdateBatch) {
      throw new Error("Batch update is unavailable.");
    }

    await onUpdateBatch({
      ...batchData,
      results: updatedResults,
    });
  };

  // Collect changed, non-empty mark inputs across every assessment.
  // Blank inputs are ignored so an empty cell never deletes an existing mark.
  const getPendingMarkChanges = () => {
    const changes = [];

    Object.entries(markInputs).forEach(([key, value]) => {
      const assessment = assessments.find((item) =>
        key.endsWith(`_${item.id}`)
      );

      if (!assessment) return;

      const suffix = `_${assessment.id}`;
      const studentId = key.slice(0, -suffix.length);
      const student = enrolledStudents.find(
        ({ student: item }) => getId(item) === studentId
      )?.student;

      if (!student || value === "" || value === null || value === undefined) {
        return;
      }

      const numericMark = Number(value);
      const savedMark = getSavedMarkValue(studentId, assessment);

      if (Number.isFinite(numericMark) && savedMark === numericMark) return;

      changes.push({
        key,
        studentId,
        student,
        assessment,
        numericMark,
      });
    });

    return changes;
  };

  const pendingMarkChanges = getPendingMarkChanges();

  // Save all changed marks with one batch update.
  const handleSaveAllMarks = async () => {
    setMessage("");
    setErrorMessage("");

    const changes = getPendingMarkChanges();

    if (changes.length === 0) {
      setMessage("There are no changed marks to save.");
      return;
    }

    for (const change of changes) {
      const fullMarks = Number(change.assessment.fullMarks);

      if (
        !Number.isFinite(change.numericMark) ||
        change.numericMark < 0 ||
        change.numericMark > fullMarks
      ) {
        setErrorMessage(
          `${getStudentName(change.student)} — ${change.assessment.name}: enter a valid mark between 0 and ${fullMarks}.`
        );
        return;
      }
    }

    const now = new Date().toISOString();
    const changesByAssessment = new Map();

    changes.forEach((change) => {
      if (!changesByAssessment.has(change.assessment.id)) {
        changesByAssessment.set(change.assessment.id, []);
      }

      changesByAssessment.get(change.assessment.id).push(change);
    });

    const updatedResults = assessments.map((assessment) => {
      const assessmentChanges = changesByAssessment.get(assessment.id);

      if (!assessmentChanges?.length) return assessment;

      const updatedMarks = { ...(assessment.marks || {}) };

      assessmentChanges.forEach((change) => {
        const existingEntry = getStudentMarkEntry(
          change.studentId,
          assessment
        );

        updatedMarks[change.studentId] = {
          studentName: getStudentName(change.student),
          studentCode: getStudentCode(change.student),
          mark: change.numericMark,
          remarks: existingEntry?.remarks || "",
          recordedAt: now,
        };
      });

      return {
        ...assessment,
        marks: updatedMarks,
        updatedAt: now,
      };
    });

    try {
      setSavingAllMarks(true);
      await persistResults(updatedResults);

      setMarkInputs((previous) => {
        const next = { ...previous };
        changes.forEach(({ key }) => delete next[key]);
        return next;
      });

      const assessmentCount = changesByAssessment.size;
      setMessage(
        `Saved ${changes.length} mark${changes.length === 1 ? "" : "s"} across ${assessmentCount} assessment${assessmentCount === 1 ? "" : "s"}.`
      );
    } catch (error) {
      console.error("Bulk mark saving failed:", error);
      setErrorMessage(error?.message || "Could not save the marks.");
    } finally {
      setSavingAllMarks(false);
    }
  };

  // Create a new assessment.
  const handleAddAssessment = async (event) => {
    event.preventDefault();

    setMessage("");
    setErrorMessage("");

    const name = assessmentForm.name.trim();
    const fullMarks = Number(assessmentForm.fullMarks);

    if (!name) {
      setErrorMessage("Please enter an assessment name.");
      return;
    }

    if (!Number.isFinite(fullMarks) || fullMarks <= 0) {
      setErrorMessage("Full marks must be greater than zero.");
      return;
    }

    if (!batchId || !onUpdateBatch) {
      setErrorMessage("Batch update is unavailable.");
      return;
    }

    const now = new Date().toISOString();

    const newAssessment = {
      id: createAssessmentId(),
      name,
      category: assessmentForm.category,
      date: assessmentForm.date,
      fullMarks,
      createdAt: now,
      marks: {},
    };

    try {
      setSavingAssessment(true);

      await persistResults([...assessments, newAssessment]);

      setAssessmentForm({
        name: "",
        fullMarks: "",
        date: "",
        category: "Class Test",
      });

      setShowAddAssessment(false);
      setMessage("Assessment added successfully.");
    } catch (error) {
      console.error("Assessment creation failed:", error);
      setErrorMessage(error?.message || "Could not create the assessment.");
    } finally {
      setSavingAssessment(false);
    }
  };

  // Calculate totals from saved marks only.
  const getStudentTotal = (studentId) =>
    assessments.reduce((total, assessment) => {
      const value = getSavedMarkValue(studentId, assessment);
      return value === null ? total : total + value;
    }, 0);

  const totalFullMarks = assessments.reduce(
    (total, assessment) => total + (Number(assessment.fullMarks) || 0),
    0
  );

  // Count students with saved marks for each assessment.
  const getAssessmentProgress = (assessment) => {
    const markedCount = enrolledStudents.reduce((count, { student }) => {
      const value = getSavedMarkValue(getId(student), assessment);
      return value === null ? count : count + 1;
    }, 0);

    return {
      marked: markedCount,
      missing: enrolledStudents.length - markedCount,
    };
  };

  const loading = studentsLoading || enrollmentsLoading;
  const errors = [studentsError, enrollmentsError].filter(Boolean);

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-brand-border bg-brand-card p-10">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-brand-muted" />
        <span className="text-sm text-brand-muted">
          Loading batch results...
        </span>
      </div>
    );
  }

  if (errors.length > 0) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        Failed to load results data. Please refresh and try again.
      </div>
    );
  }

  return (
    <div className="space-y-5 rounded-xl border border-brand-border bg-brand-card p-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-brand-muted" />
            <h2 className="text-lg font-semibold text-foreground">
              Results
            </h2>
          </div>

          <p className="mt-1 text-sm text-brand-muted">
            Manage assessments and student marks for {batchName}.
          </p>

          <p className="mt-1 text-xs text-brand-muted">
            {enrolledStudents.length} enrolled students · {assessments.length} assessments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSaveAllMarks}
            disabled={savingAllMarks || pendingMarkChanges.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-dark px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {savingAllMarks ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}
            {savingAllMarks
              ? "Saving Marks..."
              : `Save All Marks${pendingMarkChanges.length ? ` (${pendingMarkChanges.length})` : ""}`}
          </button>

          <button
            type="button"
            onClick={() => {
              setErrorMessage("");
              setMessage("");
              setShowAddAssessment(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-brand-border bg-brand-card px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-brand-bg"
          >
            <Plus size={16} />
            Add Assessment
          </button>
        </div>
      </div>

      {/* Feedback */}
      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {errorMessage && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      {/* Add Assessment Form */}
      {showAddAssessment && (
        <form
          onSubmit={handleAddAssessment}
          className="rounded-xl border border-brand-border bg-brand-bg p-4"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-foreground">
              New Assessment
            </h3>

            <button
              type="button"
              onClick={() => setShowAddAssessment(false)}
              className="rounded-lg p-1 text-brand-muted hover:bg-brand-border"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">
                Assessment Name *
              </label>
              <input
                type="text"
                required
                value={assessmentForm.name}
                onChange={(e) =>
                  setAssessmentForm((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                placeholder="e.g. Class Test 1"
                className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-sm outline-none focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">
                Full Marks *
              </label>
              <input
                type="number"
                required
                min="1"
                step="any"
                value={assessmentForm.fullMarks}
                onChange={(e) =>
                  setAssessmentForm((prev) => ({
                    ...prev,
                    fullMarks: e.target.value,
                  }))
                }
                placeholder="20"
                className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-sm outline-none focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">
                Date
              </label>
              <input
                type="date"
                value={assessmentForm.date}
                onChange={(e) =>
                  setAssessmentForm((prev) => ({
                    ...prev,
                    date: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-sm outline-none focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-brand-muted">
                Category
              </label>
              <select
                value={assessmentForm.category}
                onChange={(e) =>
                  setAssessmentForm((prev) => ({
                    ...prev,
                    category: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-sm outline-none focus:border-brand-primary"
              >
                <option>Class Test</option>
                <option>Quiz</option>
                <option>Assignment</option>
                <option>Practical</option>
                <option>Presentation</option>
                <option>Midterm</option>
                <option>Final</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddAssessment(false)}
              className="rounded-lg border border-brand-border bg-brand-card px-4 py-2 text-sm text-foreground hover:bg-brand-bg"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={savingAssessment}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-dark px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
            >
              {savingAssessment && (
                <Loader2 size={15} className="animate-spin" />
              )}
              Create Assessment
            </button>
          </div>
        </form>
      )}

      {/* Results Table */}
      {enrolledStudents.length === 0 ? (
        <div className="rounded-lg border border-dashed border-brand-border py-10 text-center">
          <p className="text-sm font-medium text-foreground">
            No enrolled students found.
          </p>
          <p className="mt-1 text-xs text-brand-muted">
            Students with active enrollments in this batch will appear here.
          </p>
        </div>
      ) : assessments.length === 0 ? (
        <div className="rounded-lg border border-dashed border-brand-border py-10 text-center">
          <ClipboardList className="mx-auto mb-2 h-8 w-8 text-brand-muted" />
          <p className="text-sm font-medium text-foreground">
            No assessments created yet.
          </p>
          <p className="mt-1 text-xs text-brand-muted">
            Create your first assessment to start entering marks.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-brand-border">
          <table className="w-full min-w-max text-left text-sm">
            <thead className="bg-brand-bg">
              <tr>
                <th className="sticky left-0 z-10 min-w-[220px] border-b border-r border-brand-border bg-brand-bg px-4 py-3 font-semibold text-foreground">
                  Student
                </th>

                {assessments.map((assessment) => {
                  const progress = getAssessmentProgress(assessment);

                  return (
                    <th
                      key={assessment.id}
                      className="min-w-[160px] border-b border-r border-brand-border px-3 py-3 align-top"
                    >
                      <div className="font-semibold text-foreground">
                        {assessment.name}
                      </div>

                      <div className="mt-1 text-xs font-normal text-brand-muted">
                        {assessment.category} · {assessment.fullMarks} marks
                      </div>

                      {assessment.date && (
                        <div className="mt-1 text-xs font-normal text-brand-muted">
                          {assessment.date}
                        </div>
                      )}

                      <div className="mt-2 text-xs font-medium text-brand-muted">
                        {progress.marked}/{enrolledStudents.length} marked
                      </div>

                      {progress.missing > 0 && (
                        <div className="mt-0.5 text-xs font-normal text-amber-600">
                          {progress.missing} missing
                        </div>
                      )}
                    </th>
                  );
                })}

                <th className="min-w-[110px] border-b border-brand-border bg-brand-bg px-4 py-3 text-right font-semibold text-foreground">
                  Total
                </th>
              </tr>
            </thead>

            <tbody>
              {enrolledStudents.map(({ student }) => {
                const studentId = getId(student);
                const total = getStudentTotal(studentId);

                const percentage =
                  totalFullMarks > 0
                    ? ((total / totalFullMarks) * 100).toFixed(1)
                    : "0.0";

                return (
                  <tr
                    key={studentId}
                    className="border-b border-brand-border last:border-0 hover:bg-brand-bg"
                  >
                    <td className="sticky left-0 z-10 border-r border-brand-border bg-brand-card px-4 py-3">
                      <div className="font-medium text-foreground">
                        {getStudentName(student)}
                      </div>

                      {getStudentCode(student) && (
                        <div className="mt-0.5 text-xs text-brand-muted">
                          {getStudentCode(student)}
                        </div>
                      )}
                    </td>

                    {assessments.map((assessment) => {
                      const assessmentId = assessment.id;
                      const key = `${studentId}_${assessmentId}`;
                      const markEntry = getStudentMarkEntry(
                        studentId,
                        assessment
                      );

                      return (
                        <td
                          key={assessmentId}
                          className="border-r border-brand-border px-3 py-2"
                        >
                          <input
                            type="number"
                            min="0"
                            max={assessment.fullMarks}
                            step="any"
                            value={getMarkValue(studentId, assessment)}
                            disabled={savingAllMarks}
                            onChange={(e) =>
                              setMarkInputs((prev) => ({
                                ...prev,
                                [key]: e.target.value,
                              }))
                            }
                            className="w-24 rounded-md border border-brand-border px-2 py-1.5 text-sm outline-none focus:border-brand-primary disabled:bg-brand-bg"
                            placeholder="—"
                          />

                          {markEntry?.recordedAt && (
                            <div className="mt-1 text-[10px] text-brand-muted">
                              Saved:{" "}
                              {new Date(
                                markEntry.recordedAt
                              ).toLocaleDateString()}
                            </div>
                          )}

                        </td>
                      );
                    })}

                    <td className="bg-brand-bg px-4 py-3 text-right">
                      <div className="font-semibold tabular-nums text-foreground">
                        {total} / {totalFullMarks}
                      </div>

                      <div className="mt-0.5 text-xs text-brand-muted">
                        {percentage}%
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default BatchResults;
