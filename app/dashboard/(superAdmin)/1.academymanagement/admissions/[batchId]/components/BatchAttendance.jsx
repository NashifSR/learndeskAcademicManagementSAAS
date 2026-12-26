
"use client";

import React, { useMemo, useState, useEffect } from "react";
import {
  CalendarDays,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Save,
  Loader2,
  Users,
  Search,
  RefreshCw,
} from "lucide-react";

const ATTENDANCE_STATUSES = [
  { value: "present", label: "Present", color: "bg-green-100 text-green-700" },
  { value: "absent", label: "Absent", color: "bg-red-100 text-red-700" },
  { value: "late", label: "Late", color: "bg-amber-100 text-amber-700" },
  { value: "excused", label: "Excused", color: "bg-brand-primary/15 text-brand-primary" },
];

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getId = (item) =>
  String(item?.id || item?._id || item?.data?.id || item?.data?._id || "");

const getStudentName = (student, enrollment) => {
  const data = student?.data || {};

  return (
    data.studentNameEn ||
    data.studentNameBn ||
    data.name ||
    enrollment?.data?.studentName ||
    "Unnamed Student"
  );
};

const getStudentCode = (student) => {
  const data = student?.data || {};

  return (
    data.serialNumber ||
    data.studentId ||
    data.studentCode ||
    data.formNumber ||
    data.admissionNumber ||
    "—"
  );
};

const getEnrollmentStatus = (enrollment) =>
  String(enrollment?.data?.status || "active").toLowerCase().trim();

const isActiveEnrollment = (enrollment) =>
  ![
    "promoted",
    "completed",
    "withdrawn",
    "transferred",
    "cancelled",
    "canceled",
  ].includes(getEnrollmentStatus(enrollment));

const BatchAttendance = ({
  batch,
  onUpdateBatch,
  enrollments = [],
  students = [],
  isLoading = false,
}) => {
  const [selectedDate, setSelectedDate] = useState(getLocalDate());
  const [attendance, setAttendance] = useState({});
  const [search, setSearch] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const batchId = getId(batch);

  // ----------------------------------------------------------
  // STUDENT LOOKUP
  // ----------------------------------------------------------

  const studentById = useMemo(() => {
    const lookup = new Map();

    students.forEach((student) => {
      lookup.set(getId(student), student);
    });

    return lookup;
  }, [students]);

  // ----------------------------------------------------------
  // ACTIVE ENROLLED STUDENTS
  // ----------------------------------------------------------

  const enrolledStudents = useMemo(() => {
    const seen = new Set();

    return enrollments
      .filter(
        (enrollment) =>
          String(enrollment.data?.batchId) === batchId &&
          isActiveEnrollment(enrollment),
      )
      .map((enrollment) => {
        const studentId = String(enrollment.data?.studentId || "");

        return {
          enrollment,
          student: studentById.get(studentId),
          studentId,
        };
      })
      .filter(({ studentId, student }) => {
        if (!studentId || !student || seen.has(studentId)) return false;

        seen.add(studentId);
        return true;
      })
      .map(({ enrollment, student, studentId }) => ({
        id: studentId,
        student,
        enrollment,
        name: getStudentName(student, enrollment),
        code: getStudentCode(student),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [enrollments, batchId, studentById]);

  // ----------------------------------------------------------
  // LOAD SAVED ATTENDANCE FOR SELECTED DATE
  // ----------------------------------------------------------

  useEffect(() => {
    const records = batch?.data?.attendance || [];

    const dayRecord = records.find(
      (record) => record.date === selectedDate,
    );

    const savedEntries = dayRecord?.records || {};

    const nextAttendance = {};

    enrolledStudents.forEach(({ id }) => {
      const saved = savedEntries[id];

      nextAttendance[id] = saved?.status || "";
    });

    setAttendance(nextAttendance);
    setError("");
    setSuccess("");
  }, [batch, selectedDate, enrolledStudents]);

  // ----------------------------------------------------------
  // DAILY STATISTICS
  // ----------------------------------------------------------

  const stats = useMemo(() => {
    const values = Object.values(attendance);

    return {
      total: enrolledStudents.length,
      present: values.filter((value) => value === "present").length,
      absent: values.filter((value) => value === "absent").length,
      late: values.filter((value) => value === "late").length,
      excused: values.filter((value) => value === "excused").length,
      unmarked: enrolledStudents.length - values.filter(Boolean).length,
    };
  }, [attendance, enrolledStudents]);

  // ----------------------------------------------------------
  // FILTER
  // ----------------------------------------------------------

  const filteredStudents = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return enrolledStudents;

    return enrolledStudents.filter(
      ({ name, code }) =>
        name.toLowerCase().includes(query) ||
        code.toLowerCase().includes(query),
    );
  }, [enrolledStudents, search]);

  // ----------------------------------------------------------
  // CHANGE ATTENDANCE
  // ----------------------------------------------------------

  const handleStatusChange = (studentId, status) => {
    setAttendance((previous) => ({
      ...previous,
      [studentId]: status,
    }));

    setError("");
    setSuccess("");
  };

  const markAllPresent = () => {
    const next = {};

    enrolledStudents.forEach(({ id }) => {
      next[id] = "present";
    });

    setAttendance(next);
    setError("");
    setSuccess("");
  };

  // ----------------------------------------------------------
  // SAVE ATTENDANCE
  // ----------------------------------------------------------

  const handleSave = async () => {
    if (!batch || !onUpdateBatch) {
      setError("Batch information is unavailable.");
      return;
    }

    if (!selectedDate) {
      setError("Please select an attendance date.");
      return;
    }

    if (isSaving) return;

    if (stats.unmarked > 0) {
      setError(
        `Please mark attendance for all students. ${stats.unmarked} student(s) are still unmarked.`,
      );
      return;
    }

    try {
      setIsSaving(true);
      setError("");
      setSuccess("");

      const existingAttendance = Array.isArray(batch.data?.attendance)
        ? batch.data.attendance
        : [];

      const existingDay = existingAttendance.find(
        (record) => record.date === selectedDate,
      );

      const records = {};

      enrolledStudents.forEach(({ id, name, code }) => {
        records[id] = {
          studentId: id,
          studentName: name,
          studentCode: code,
          status: attendance[id],
        };
      });

      const updatedDay = {
        ...(existingDay || {}),
        date: selectedDate,
        records: {
          ...(existingDay?.records || {}),
          ...records,
        },
        updatedAt: new Date().toISOString(),
      };

      const nextAttendance = existingAttendance.some(
        (record) => record.date === selectedDate,
      )
        ? existingAttendance.map((record) =>
            record.date === selectedDate ? updatedDay : record,
          )
        : [...existingAttendance, updatedDay];

      await onUpdateBatch({
        attendance: nextAttendance,
      });

      setSuccess("Attendance saved successfully.");
    } catch (err) {
      console.error("Attendance save failed:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Could not save attendance.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  if (isLoading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-brand-border bg-brand-card p-12">
        <Loader2 className="h-6 w-6 animate-spin text-brand-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-brand-dark">
            Attendance
          </h2>
          <p className="mt-1 text-sm text-brand-muted">
            Record and manage attendance for this batch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <CalendarDays
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted"
            />
            <input
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="rounded-lg border border-brand-border bg-brand-card py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-muted/50"
            />
          </div>

          <button
            type="button"
            onClick={markAllPresent}
            disabled={!enrolledStudents.length}
            className="rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-sm font-medium text-foreground hover:bg-brand-bg disabled:opacity-50"
          >
            Mark all present
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || !enrolledStudents.length}
            className="flex items-center gap-2 rounded-lg bg-brand-dark px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark-hover disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Save size={15} />
            )}
            Save attendance
          </button>
        </div>
      </div>

      {/* FEEDBACK */}

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 size={16} />
          {success}
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          {
            label: "Total students",
            value: stats.total,
            icon: Users,
            color: "text-foreground",
            bg: "bg-brand-bg",
          },
          {
            label: "Present",
            value: stats.present,
            icon: CheckCircle2,
            color: "text-green-700",
            bg: "bg-green-50",
          },
          {
            label: "Absent",
            value: stats.absent,
            icon: XCircle,
            color: "text-red-700",
            bg: "bg-red-50",
          },
          {
            label: "Late",
            value: stats.late,
            icon: Clock,
            color: "text-amber-700",
            bg: "bg-amber-50",
          },
          {
            label: "Unmarked",
            value: stats.unmarked,
            icon: AlertCircle,
            color: "text-brand-primary",
            bg: "bg-brand-primary/10",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-brand-border bg-brand-card p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-brand-muted">{item.label}</span>
                <span className={`rounded-lg p-2 ${item.bg}`}>
                  <Icon size={16} className={item.color} />
                </span>
              </div>

              <p className="mt-3 text-2xl font-semibold text-brand-dark">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* STUDENT LIST */}

      <div className="overflow-hidden rounded-xl border border-brand-border bg-brand-card">
        <div className="flex flex-col justify-between gap-3 border-b border-brand-border p-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-brand-dark">
              Student attendance
            </h3>
            <p className="mt-1 text-xs text-brand-muted">
              {selectedDate} · {stats.total} enrolled students
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search students..."
              className="w-full rounded-lg border border-brand-border py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-muted/50"
            />
          </div>
        </div>

        {enrolledStudents.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="mx-auto h-8 w-8 text-brand-muted/50" />
            <p className="mt-3 text-sm font-medium text-foreground">
              No enrolled students
            </p>
            <p className="mt-1 text-xs text-brand-muted">
              Enroll students in this batch before recording attendance.
            </p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-8 text-center text-sm text-brand-muted">
            No students match your search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-bg text-xs text-brand-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 font-medium">Student ID</th>
                  <th className="px-4 py-3 font-medium">Attendance status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-brand-border">
                {filteredStudents.map(({ id, name, code }) => {
                  const status = attendance[id];

                  return (
                    <tr key={id} className="hover:bg-brand-bg">
                      <td className="px-4 py-3">
                        <span className="font-medium text-foreground">
                          {name}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-xs text-brand-muted">
                        {code}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {ATTENDANCE_STATUSES.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() =>
                                handleStatusChange(id, option.value)
                              }
                              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                status === option.value
                                  ? option.color + " ring-1 ring-current"
                                  : "bg-brand-bg text-brand-muted hover:bg-brand-border"
                              }`}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* FOOTER */}

        {enrolledStudents.length > 0 && (
          <div className="flex flex-col justify-between gap-2 border-t border-brand-border bg-brand-bg px-4 py-3 text-xs text-brand-muted sm:flex-row sm:items-center">
            <span>
              {stats.total - stats.unmarked} of {stats.total} students marked
            </span>

            <span>
              {stats.unmarked > 0
                ? `${stats.unmarked} attendance record(s) remaining`
                : "All students marked"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default BatchAttendance;
