"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Search,
  Users,
  User,
  Phone,
  GraduationCap,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  Eye,
  ExternalLink,
  UserRound,
} from "lucide-react";

import useAssets from "@/API/useAssets";

const LIST_QUERY_BASE = Object.freeze({
  pagination: Object.freeze({ page: 1, limit: 100 }),
  requireAuth: true,
});

const ACTIVE_ENROLLMENT_STATUSES = new Set([
  "active",
  "enrolled",
  "running",
]);

const getId = (item) => String(item?.id || item?._id || "");

const normalizeStatus = (status) =>
  String(status || "unknown").toLowerCase().trim();

const isCurrentEnrollment = (status) =>
  ACTIVE_ENROLLMENT_STATUSES.has(normalizeStatus(status));

const getTimestamp = (date) => {
  if (!date) return 0;
  const timestamp = new Date(date).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const formatDate = (date) => {
  if (!date) return "—";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return String(date);

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const StudentProfiles = () => {
  const router = useRouter();

  // ============================================================
  // DATA
  // ============================================================

  const {
    assets: enrollments = [],
    loading: enrollmentLoading,
    error: enrollmentError,
    getAssets: refreshEnrollments,
  } = useAssets({ type: "admissions", ...LIST_QUERY_BASE });

  const {
    assets: studentProfiles = [],
    loading: studentsLoading,
    error: studentsError,
    getAssets: refreshStudents,
  } = useAssets({ type: "student", ...LIST_QUERY_BASE });



  const {
    assets: batches = [],
    loading: batchesLoading,
    getAssets: refreshBatches,
  } = useAssets({ type: "batches", ...LIST_QUERY_BASE });

  // ============================================================
  // STATE
  // ============================================================

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedStudent, setExpandedStudent] = useState(null);

  const loading =
    enrollmentLoading || studentsLoading || batchesLoading;

  const error = enrollmentError || studentsError;

  // ============================================================
  // LOOKUP MAPS
  // ============================================================
  const studentMap = useMemo(() => {
    return new Map(
      studentProfiles.map((student) => [getId(student), student])
    );
  }, [studentProfiles]);
  
  const batchMap = useMemo(() => {
    return new Map(
      batches.map((batch) => [getId(batch), batch])
    );
  }, [batches]);

  // ============================================================
  // BUILD MASTER STUDENT LIST
  // ============================================================

  const enrolledStudents = useMemo(() => {
    const groupedStudents = new Map();

    enrollments.forEach((enrollment) => {
      const data = enrollment?.data || {};
      const studentAssetId = String(data.studentId || "");

      if (!studentAssetId) return;

      if (!groupedStudents.has(studentAssetId)) {
        const profile = studentMap.get(studentAssetId);

        groupedStudents.set(studentAssetId, {
          id: studentAssetId,
          profile,
          name:
            profile?.data?.name ||
            data.studentName ||
            "Unnamed Student",
          studentCode:
            profile?.data?.studentId ||
            data.studentCode ||
            "—",
          guardianName: profile?.data?.guardianName || "—",
          guardianPhone: profile?.data?.guardianPhone || "—",
          gender: profile?.data?.gender || "—",
          address: profile?.data?.address || "—",
          dateOfBirth: profile?.data?.dateOfBirth || "",
          profileStatus: profile?.data?.status || "active",
          enrollments: [],
        });
      }

      const student = groupedStudents.get(studentAssetId);
      const enrollmentId = getId(enrollment);

      if (
        student.enrollments.some(
          (item) => item.enrollmentId === enrollmentId
        )
      ) {
        return;
      }

      const batchId = String(data.batchId || "");
      const batch = batchMap.get(batchId);

      student.enrollments.push({
        enrollmentId,
        batchId,
        batchName:
          batch?.data?.batchName ||
          data.batchName ||
          "Unknown Batch",
        batchCode:
          batch?.data?.batchCode ||
          data.batchCode ||
          "—",
        className:
          batch?.data?.className ||
          data.className ||
          "—",
        admissionDate: data.admissionDate || "",
        status: normalizeStatus(data.status),
      });
    });

    return Array.from(groupedStudents.values()).map((student) => {
      const sortedEnrollments = [...student.enrollments].sort(
        (a, b) =>
          getTimestamp(b.admissionDate) - getTimestamp(a.admissionDate)
      );

      const currentEnrollment =
        sortedEnrollments.find((item) =>
          isCurrentEnrollment(item.status)
        ) ||
        sortedEnrollments[0] ||
        null;

      return {
        ...student,
        currentEnrollment,
        hasActiveEnrollment: Boolean(
          currentEnrollment &&
            isCurrentEnrollment(currentEnrollment.status)
        ),
      };
    });
  }, [enrollments, studentMap, batchMap]);

  // ============================================================
  // FILTERS
  // ============================================================

  const filteredStudents = useMemo(() => {
    const query = search.toLowerCase().trim();

    return enrolledStudents.filter((student) => {
      const enrollment = student.currentEnrollment;

      const matchesSearch =
        !query ||
        [
          student.name,
          student.studentCode,
          student.guardianName,
          student.guardianPhone,
          student.address,
          enrollment?.batchName,
          enrollment?.batchCode,
          enrollment?.className,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && student.hasActiveEnrollment) ||
        (statusFilter === "other" && !student.hasActiveEnrollment);

      return matchesSearch && matchesStatus;
    });
  }, [enrolledStudents, search, statusFilter]);

  // ============================================================
  // SUMMARY
  // ============================================================

  const totalEnrollments = useMemo(
    () =>
      enrolledStudents.reduce(
        (total, student) => total + student.enrollments.length,
        0
      ),
    [enrolledStudents]
  );

  const activeStudents = useMemo(
    () =>
      enrolledStudents.filter((student) => student.hasActiveEnrollment)
        .length,
    [enrolledStudents]
  );

  // ============================================================
  // REFRESH
  // ============================================================

  const handleRefresh = async () => {
    try {
      await Promise.all([
        refreshEnrollments?.(),
        refreshStudents?.(),
        refreshBatches?.(),
      ]);
    } catch (err) {
      console.error("Failed to refresh student profiles:", err);
    }
  };

  // ============================================================
  // ACTIONS
  // ============================================================

  const toggleStudentDetails = (studentId) => {
    setExpandedStudent((current) =>
      current === studentId ? null : studentId
    );
  };

  const openStudentProfile = (studentId) => {
    if (!studentId) return;
    router.push(
      `/dashboard/1.academymanagement/studentprofiles/${studentId}`
    );
  };

  const openBatch = (batchId) => {
    if (!batchId) return;
    router.push(
      `/dashboard/1.academymanagement/admissions/${batchId}`
    );
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="page-container space-y-6">
      {/* HEADER */}
      <div className="page-header mb-0">
        <div>
          <h1 className="page-title">
            Student Profiles
          </h1>

          <p className="page-description">
            Manage all students enrolled in your institute.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading}
          className="btn btn-secondary"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="error-message flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
          <AlertCircle size={18} />
          <span>
            Could not load student information. Check the browser
            console and API response.
          </span>
        </div>
      )}

      {/* SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-brand-primary/10 p-3 text-brand-primary">
              <Users size={22} />
            </div>

            <div>
              <p className="text-sm text-brand-muted">Total Students</p>
              <p className="text-2xl font-bold text-brand-dark">
                {enrolledStudents.length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600">
              <GraduationCap size={22} />
            </div>

            <div>
              <p className="text-sm text-brand-muted">
                Currently Enrolled
              </p>
              <p className="text-2xl font-bold text-brand-dark">
                {activeStudents}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-50 p-3 text-purple-600">
              <CalendarDays size={22} />
            </div>

            <div>
              <p className="text-sm text-brand-muted">
                Total Enrollment Records
              </p>
              <p className="text-2xl font-bold text-brand-dark">
                {totalEnrollments}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, ID, class, batch or guardian..."
            className="input pl-10 pr-4"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="select sm:w-56"
        >
          <option value="all">All Students</option>
          <option value="active">Currently Enrolled</option>
          <option value="other">No Active Enrollment</option>
        </select>
      </div>

      {/* STUDENT TABLE */}
      <div className="card overflow-hidden p-0">
        <div className="card-header mb-0 border-b border-brand-border px-5 py-4">
          <div>
            <h2 className="section-title mb-0">
              Student List
            </h2>

            <p className="page-description mt-1 text-xs">
              Showing {filteredStudents.length} of{" "}
              {enrolledStudents.length} students
            </p>
          </div>
        </div>

        {loading ? (
          <div className="empty-state flex items-center justify-center gap-3 text-sm">
            <RefreshCw size={18} className="animate-spin" />
            Loading student records...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="empty-state">
            <Users
              size={36}
              className="mx-auto mb-3 text-brand-muted/50"
            />

            <p className="font-medium text-foreground">
              No enrolled students found
            </p>

            <p className="mt-1 text-sm text-brand-muted">
              Students will appear here after they are enrolled
              into a batch.
            </p>
          </div>
        ) : (
          <div className="table-container rounded-none border-0">
            <table className="table">
              <thead className="text-xs uppercase">
                <tr>
                  <th>Student</th>
                  <th>Student ID</th>
                  <th>Current Class / Batch</th>
                  <th>Guardian</th>
                  <th>Phone</th>
                  <th>Admission Date</th>
                  <th>Status</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-brand-border">
                {filteredStudents.map((student) => {
                  const isExpanded = expandedStudent === student.id;
                  const enrollment = student.currentEnrollment;

                  return (
                    <React.Fragment key={student.id}>
                      <tr className="hover:bg-brand-bg">
                        {/* STUDENT */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary">
                              <User size={19} />
                            </div>

                            <div>
                              <p className="font-medium text-brand-dark">
                                {student.name}
                              </p>

                              <p className="text-xs capitalize text-brand-muted">
                                {student.gender}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* STUDENT ID */}
                        <td className="px-5 py-4 font-medium text-foreground">
                          {student.studentCode}
                        </td>

                        {/* CURRENT CLASS / BATCH */}
                        <td className="px-5 py-4">
                          {enrollment ? (
                            <div className="min-w-[150px]">
                              <p className="font-semibold text-foreground">
                                {enrollment.className}
                              </p>

                              <p className="mt-1 text-xs text-brand-muted">
                                {enrollment.batchName}
                              </p>
                            </div>
                          ) : (
                            <span className="text-brand-muted">
                              No batch assigned
                            </span>
                          )}
                        </td>

                        {/* GUARDIAN */}
                        <td className="px-5 py-4 text-brand-muted">
                          {student.guardianName}
                        </td>

                        {/* PHONE */}
                        <td className="px-5 py-4 text-brand-muted">
                          <div className="flex items-center gap-2">
                            <Phone
                              size={14}
                              className="text-brand-muted"
                            />
                            {student.guardianPhone}
                          </div>
                        </td>

                        {/* ADMISSION DATE */}
                        <td className="px-5 py-4 text-brand-muted">
                          {formatDate(enrollment?.admissionDate)}
                        </td>

                        {/* STATUS */}
                        <td className="px-5 py-4">
                          {enrollment ? (
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                                student.hasActiveEnrollment
                                  ? "bg-green-50 text-green-700"
                                  : "bg-brand-bg text-brand-muted"
                              }`}
                            >
                              {student.hasActiveEnrollment
                                ? "Currently Enrolled"
                                : enrollment.status}
                            </span>
                          ) : (
                            <span className="text-xs text-brand-muted">
                              Unknown
                            </span>
                          )}
                        </td>

                        {/* ACTIONS */}
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() =>
                                openStudentProfile(student.id)
                              }
                              className="rounded-lg p-2 text-brand-primary hover:bg-brand-primary/10"
                              title="View student profile"
                            >
                              <UserRound size={18} />
                            </button>

                            {enrollment?.batchId && (
                              <button
                                onClick={() =>
                                  openBatch(enrollment.batchId)
                                }
                                className="rounded-lg p-2 text-brand-muted hover:bg-brand-bg"
                                title="Manage current/latest batch"
                              >
                                <ExternalLink size={18} />
                              </button>
                            )}

                            <button
                              onClick={() =>
                                toggleStudentDetails(student.id)
                              }
                              className="rounded-lg p-2 text-brand-muted hover:bg-brand-bg"
                              title="Show more information"
                            >
                              <Eye size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* EXPANDED DETAILS */}
                      {isExpanded && (
                        <tr className="bg-brand-bg">
                          <td colSpan={8} className="px-5 py-4">
                            <div className="grid gap-5 md:grid-cols-2">
                              <div>
                                <h3 className="mb-3 text-sm font-semibold text-foreground">
                                  Student Information
                                </h3>

                                <div className="space-y-2 text-sm text-brand-muted">
                                  <p>
                                    <strong>Address:</strong>{" "}
                                    {student.address}
                                  </p>

                                  <p>
                                    <strong>Date of Birth:</strong>{" "}
                                    {formatDate(student.dateOfBirth)}
                                  </p>

                                  <p>
                                    <strong>Profile Status:</strong>{" "}
                                    <span className="capitalize">
                                      {student.profileStatus}
                                    </span>
                                  </p>
                                </div>
                              </div>

                              <div>
                                <h3 className="mb-3 text-sm font-semibold text-foreground">
                                  Current / Latest Enrollment
                                </h3>

                                {enrollment ? (
                                  <div className="rounded-lg border bg-brand-card p-4">
                                    <p className="font-semibold text-brand-dark">
                                      {enrollment.className}
                                    </p>

                                    <p className="mt-1 text-sm text-brand-muted">
                                      {enrollment.batchName}
                                    </p>

                                    <p className="mt-2 text-xs text-brand-muted">
                                      Batch Code: {enrollment.batchCode}
                                    </p>

                                    <p className="mt-1 text-xs text-brand-muted">
                                      Admission Date:{" "}
                                      {formatDate(
                                        enrollment.admissionDate
                                      )}
                                    </p>

                                    <p className="mt-1 text-xs text-brand-muted">
                                      Enrollment Status:{" "}
                                      <span className="capitalize">
                                        {enrollment.status}
                                      </span>
                                    </p>

                                    {enrollment.batchId && (
                                      <button
                                        onClick={() =>
                                          openBatch(enrollment.batchId)
                                        }
                                        className="mt-3 rounded-lg border px-3 py-2 text-xs font-medium text-brand-primary hover:bg-brand-primary/10"
                                      >
                                        Manage Batch
                                      </button>
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-sm text-brand-muted">
                                    No enrollment record available.
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentProfiles;