
"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  Users,
  CreditCard,
  Printer,
  CheckSquare,
  Square,
  Loader2,
  AlertCircle,
  GraduationCap,
  User,
  Layers,
} from "lucide-react";

import useAssets from "@/API/useAssets";

// ============================================================
// HELPERS
// ============================================================

const INACTIVE_STATUSES = [
  "promoted",
  "completed",
  "withdrawn",
  "transferred",
  "cancelled",
  "canceled",
];

const getId = (item) =>
  String(
    item?.id ||
      item?._id ||
      item?.data?.id ||
      item?.data?._id ||
      "",
  );

const getStatus = (record) =>
  String(record?.data?.status || "active").toLowerCase().trim();

const isCurrentEnrollment = (enrollment) =>
  !INACTIVE_STATUSES.includes(getStatus(enrollment));

const getImageUrl = (value) => {
  if (!value) return "";

  if (typeof value === "string") return value;

  if (typeof value === "object") {
    return (
      value.secure_url ||
      value.url ||
      value.imageUrl ||
      value.src ||
      value.path ||
      ""
    );
  }

  return "";
};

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
    data.birthRegNumber ||
    data.birthRegistrationNumber ||
    "—"
  );
};

const getBatchName = (batch) =>
  batch?.data?.batchName ||
  batch?.data?.name ||
  "Unknown Batch";

const getClassName = (enrollment) =>
  enrollment?.data?.className || "—";

const chunkArray = (array, size) => {
  const chunks = [];

  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }

  return chunks;
};

// ============================================================
// COMPONENT
// ============================================================

const IdCards = () => {
  // ----------------------------------------------------------
  // FETCH DATA
  // ----------------------------------------------------------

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

  const {
    assets: batchRecords = [],
    loading: batchesLoading,
  } = useAssets({
    type: "batches",
    pagination: { page: 1, limit: 1000 },
  });

  // Institution profile
  const {
    assets: businessProfiles = [],
    loading: businessProfileLoading,
  } = useAssets({
    type: "business_profile",
  });

  // ----------------------------------------------------------
  // INSTITUTION INFORMATION
  // ----------------------------------------------------------

  // Same selection approach as the Business Profile page.
  const instituteProfile = businessProfiles[0] || null;
  const instituteData = instituteProfile?.data || {};

  const instituteName =
    instituteData.companyName ||
    instituteData.institutionName ||
    instituteData.name ||
    instituteData.businessName ||
    "Institute Name";

  const instituteLogo = getImageUrl(
    instituteData.institutionLogo,
  );

  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------

  const [search, setSearch] = useState("");
  const [selectedBatch, setSelectedBatch] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);

  const [visibleFields, setVisibleFields] = useState([
    "studentName",
    "studentCode",
    "className",
    "batchName",
    "guardianPhone",
  ]);

  // ----------------------------------------------------------
  // LOOKUPS
  // ----------------------------------------------------------

  const studentById = useMemo(() => {
    const lookup = new Map();

    students.forEach((student) => {
      lookup.set(getId(student), student);
    });

    return lookup;
  }, [students]);

  const batchById = useMemo(() => {
    const lookup = new Map();

    batchRecords.forEach((batch) => {
      lookup.set(getId(batch), batch);
    });

    return lookup;
  }, [batchRecords]);

  // ----------------------------------------------------------
  // CURRENTLY ENROLLED STUDENTS
  // ----------------------------------------------------------

  const enrolledStudents = useMemo(() => {
    const studentMap = new Map();

    const currentEnrollments = allEnrollments.filter(
      isCurrentEnrollment,
    );

    currentEnrollments.forEach((enrollment) => {
      const studentId = String(enrollment.data?.studentId || "");

      if (!studentId || studentMap.has(studentId)) return;

      const student = studentById.get(studentId);

      if (!student) return;

      const batchId = String(enrollment.data?.batchId || "");
      const batch = batchById.get(batchId);

      const studentData = student.data || {};

      studentMap.set(studentId, {
        id: studentId,
        student,
        enrollment,
        data: studentData,
        studentName: getStudentName(student, enrollment),
        studentCode: getStudentCode(student),
        studentPhoto: getImageUrl(studentData.studentPhoto),
        batchId,
        batchName:
          getBatchName(batch) !== "Unknown Batch"
            ? getBatchName(batch)
            : enrollment.data?.batchName || "Unknown Batch",
        className: getClassName(enrollment),
      });
    });

    return Array.from(studentMap.values());
  }, [allEnrollments, studentById, batchById]);

  // ----------------------------------------------------------
  // AVAILABLE BATCHES
  // ----------------------------------------------------------

  const availableBatches = useMemo(() => {
    const batchIds = new Set(
      enrolledStudents.map((student) => student.batchId),
    );

    return batchRecords.filter((batch) =>
      batchIds.has(getId(batch)),
    );
  }, [batchRecords, enrolledStudents]);

  // ----------------------------------------------------------
  // SEARCH AND FILTER
  // ----------------------------------------------------------

  const filteredStudents = useMemo(() => {
    const query = search.toLowerCase().trim();

    return enrolledStudents.filter((student) => {
      if (
        selectedBatch !== "all" &&
        student.batchId !== selectedBatch
      ) {
        return false;
      }

      if (!query) return true;

      const data = student.data;

      const searchableValues = [
        student.studentName,
        student.studentCode,
        student.batchName,
        student.className,
        data.guardianName,
        data.guardianPhone,
        data.studentNameBn,
        data.studentNameEn,
      ];

      return searchableValues
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(query),
        );
    });
  }, [enrolledStudents, search, selectedBatch]);

  // ----------------------------------------------------------
  // SELECTION
  // ----------------------------------------------------------

  const selectedStudents = useMemo(
    () =>
      enrolledStudents.filter((student) =>
        selectedIds.includes(student.id),
      ),
    [enrolledStudents, selectedIds],
  );

  const allFilteredSelected =
    filteredStudents.length > 0 &&
    filteredStudents.every((student) =>
      selectedIds.includes(student.id),
    );

  const toggleStudent = (studentId) => {
    setSelectedIds((previous) =>
      previous.includes(studentId)
        ? previous.filter((id) => id !== studentId)
        : [...previous, studentId],
    );
  };

  const toggleAllFiltered = () => {
    if (allFilteredSelected) {
      setSelectedIds((previous) =>
        previous.filter(
          (id) =>
            !filteredStudents.some(
              (student) => student.id === id,
            ),
        ),
      );
    } else {
      setSelectedIds((previous) =>
        Array.from(
          new Set([
            ...previous,
            ...filteredStudents.map((student) => student.id),
          ]),
        ),
      );
    }
  };

  // ----------------------------------------------------------
  // CARD FIELDS
  // ----------------------------------------------------------

  const fields = [
    { id: "studentName", label: "Student Name" },
    { id: "studentCode", label: "Student ID" },
    { id: "className", label: "Class" },
    { id: "batchName", label: "Batch" },
    { id: "guardianName", label: "Guardian Name" },
    { id: "guardianPhone", label: "Guardian Phone" },
  ];

  const toggleField = (fieldId) => {
    setVisibleFields((previous) =>
      previous.includes(fieldId)
        ? previous.filter((field) => field !== fieldId)
        : [...previous, fieldId],
    );
  };

  const getFieldValue = (student, fieldId) => {
    switch (fieldId) {
      case "studentName":
        return student.studentName;
      case "studentCode":
        return student.studentCode;
      case "className":
        return student.className;
      case "batchName":
        return student.batchName;
      case "guardianName":
        return student.data.guardianName || "—";
      case "guardianPhone":
        return student.data.guardianPhone || "—";
      default:
        return "—";
    }
  };

  // ----------------------------------------------------------
  // PDF / PRINT GENERATION
  // ----------------------------------------------------------

  const printPages = useMemo(
    () => chunkArray(selectedStudents, 8),
    [selectedStudents],
  );

  const handleGenerate = () => {
    if (selectedStudents.length === 0) return;

    window.print();
  };

  const isLoading =
    studentsLoading ||
    enrollmentsLoading ||
    batchesLoading ||
    businessProfileLoading;

  // ----------------------------------------------------------
  // LOADING
  // ----------------------------------------------------------

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-sm text-brand-muted">
        <Loader2 className="animate-spin" size={20} />
        Loading student records...
      </div>
    );
  }

  // ----------------------------------------------------------
  // ERROR
  // ----------------------------------------------------------

  if (studentsError || enrollmentsError) {
    return (
      <div className="m-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        <AlertCircle size={20} />
        Failed to load student or enrollment records.
      </div>
    );
  }

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <>
      <main className="page-container min-h-screen bg-brand-bg">
        <div className="mx-auto max-w-7xl space-y-6">

          {/* HEADER */}

          <div>
            <div className="flex items-center gap-2 text-xs text-brand-muted">
              <CreditCard size={15} />
              Student Management
            </div>

            <div className="page-header mt-2 mb-0">
              <div>
                <h1 className="page-title">
                  Student ID Cards
                </h1>

                <p className="page-description">
                  Select enrolled students and generate printable ID cards.
                </p>
              </div>

              <button
                onClick={handleGenerate}
                disabled={selectedStudents.length === 0}
                className="btn btn-primary"
              >
                <Printer size={15} />
                Generate ID Cards ({selectedStudents.length})
              </button>
            </div>
          </div>

          {/* SUMMARY */}

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="card">
              <div className="flex items-center justify-between">
                <p className="text-xs text-brand-muted">
                  Enrolled Students
                </p>
                <Users size={18} className="text-brand-muted" />
              </div>

              <p className="mt-2 text-2xl font-bold text-brand-dark">
                {enrolledStudents.length}
              </p>
            </div>

            <div className="card">
              <div className="flex items-center justify-between">
                <p className="text-xs text-brand-muted">
                  Selected Students
                </p>
                <CheckSquare size={18} className="text-brand-muted" />
              </div>

              <p className="mt-2 text-2xl font-bold text-brand-dark">
                {selectedStudents.length}
              </p>
            </div>

            <div className="card">
              <div className="flex items-center justify-between">
                <p className="text-xs text-brand-muted">
                  Available Batches
                </p>
                <Layers size={18} className="text-brand-muted" />
              </div>

              <p className="mt-2 text-2xl font-bold text-brand-dark">
                {availableBatches.length}
              </p>
            </div>
          </div>

          {/* DESIGN AND CUSTOMIZATION */}

          <div className="grid gap-6 lg:grid-cols-[1fr_300px]">

            {/* CARD PREVIEW */}

            <div className="rounded-xl border border-brand-border bg-brand-card p-5">
              <div className="mb-5">
                <h2 className="text-sm font-bold text-brand-dark">
                  ID Card Design
                </h2>

                <p className="mt-1 text-xs text-brand-muted">
                  Default horizontal student ID card.
                </p>
              </div>

              <div className="flex min-h-[250px] items-center justify-center rounded-xl bg-brand-bg p-6">
                <div className="w-full max-w-[390px] overflow-hidden rounded-xl border border-brand-border bg-brand-card shadow-md">

                  <div className="flex items-center gap-3 bg-brand-dark px-4 py-3 text-white">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-brand-card/15">
                      {instituteLogo ? (
                        <img
                          src={instituteLogo}
                          alt={`${instituteName} logo`}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <GraduationCap size={24} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {instituteName}
                      </p>

                      <p className="text-[9px] tracking-widest text-brand-muted/50">
                        STUDENT IDENTITY CARD
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4 p-4">
                    <div className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-brand-border bg-brand-bg">
                      {enrolledStudents[0]?.studentPhoto ? (
                        <img
                          src={enrolledStudents[0].studentPhoto}
                          alt="Student preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User size={38} className="text-brand-muted" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                      {visibleFields.map((fieldId) => {
                        const field = fields.find(
                          (item) => item.id === fieldId,
                        );

                        return (
                          <div key={fieldId}>
                            <p className="text-[8px] font-semibold uppercase text-brand-muted">
                              {field?.label}
                            </p>

                            <p className="truncate text-[11px] font-semibold text-foreground">
                              {fieldId === "studentName"
                                ? "Student Name"
                                : fieldId === "studentCode"
                                  ? "2026-001"
                                  : fieldId === "className"
                                    ? "Computer Operation"
                                    : fieldId === "batchName"
                                      ? "Batch 01"
                                      : fieldId === "guardianName"
                                        ? "Guardian Name"
                                        : "01XXXXXXXXX"}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-brand-border bg-brand-bg px-4 py-2 text-center">
                    <p className="text-[9px] font-medium text-brand-muted">
                      Academic Year 2026
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* FIELD OPTIONS */}

            <div className="rounded-xl border border-brand-border bg-brand-card p-5">
              <h2 className="text-sm font-bold text-brand-dark">
                Card Information
              </h2>

              <p className="mt-1 text-xs text-brand-muted">
                Choose which information appears on each card.
              </p>

              <div className="mt-5 space-y-4">
                {fields.map((field) => {
                  const checked = visibleFields.includes(field.id);

                  return (
                    <label
                      key={field.id}
                      className="flex cursor-pointer items-center gap-3 text-xs text-foreground"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleField(field.id)}
                        className="h-4 w-4 accent-zinc-950"
                      />

                      {field.label}
                    </label>
                  );
                })}
              </div>

              <div className="mt-5 border-t border-brand-border pt-4">
                <p className="text-[11px] text-brand-muted">
                  Card size
                </p>

                <p className="mt-1 text-xs font-semibold text-foreground">
                  CR80 — 85.6 × 54 mm
                </p>
              </div>
            </div>
          </div>

          {/* STUDENT SELECTION */}

          <div className="overflow-hidden rounded-xl border border-brand-border bg-brand-card">
            <div className="border-b border-brand-border p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-sm font-bold text-brand-dark">
                    Select Students
                  </h2>

                  <p className="mt-1 text-xs text-brand-muted">
                    Only currently enrolled students are shown.
                  </p>
                </div>

                <p className="text-xs font-semibold text-brand-muted">
                  {selectedStudents.length} selected
                </p>
              </div>

              {/* SEARCH AND FILTER */}

              <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_220px]">
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted"
                  />

                  <input
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder="Search student name, ID or guardian..."
                    className="w-full rounded-lg border border-brand-border py-2.5 pl-10 pr-3 text-xs outline-none focus:border-brand-dark"
                  />
                </div>

                <select
                  value={selectedBatch}
                  onChange={(event) =>
                    setSelectedBatch(event.target.value)
                  }
                  className="rounded-lg border border-brand-border bg-brand-card px-3 py-2.5 text-xs outline-none focus:border-brand-dark"
                >
                  <option value="all">
                    All Batches
                  </option>

                  {availableBatches.map((batch) => (
                    <option
                      key={getId(batch)}
                      value={getId(batch)}
                    >
                      {getBatchName(batch)}
                    </option>
                  ))}
                </select>
              </div>

              {/* SELECT ALL */}

              <div className="mt-4 flex items-center justify-between border-t border-brand-border pt-4">
                <button
                  onClick={toggleAllFiltered}
                  disabled={filteredStudents.length === 0}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-foreground disabled:opacity-40"
                >
                  {allFilteredSelected ? (
                    <CheckSquare size={16} />
                  ) : (
                    <Square size={16} />
                  )}

                  Select all visible students
                </button>

                <span className="text-[11px] text-brand-muted">
                  {filteredStudents.length} students found
                </span>
              </div>
            </div>

            {/* STUDENT LIST */}

            {filteredStudents.length === 0 ? (
              <div className="p-12 text-center">
                <Users
                  size={30}
                  className="mx-auto mb-3 text-brand-muted/50"
                />

                <p className="text-sm font-semibold text-foreground">
                  No enrolled students found
                </p>

                <p className="mt-1 text-xs text-brand-muted">
                  Try changing your search or batch filter.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-brand-border">
                {filteredStudents.map((student) => {
                  const checked = selectedIds.includes(student.id);

                  return (
                    <label
                      key={student.id}
                      className={`flex cursor-pointer items-center gap-4 px-5 py-4 transition hover:bg-brand-bg ${
                        checked ? "bg-brand-bg" : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleStudent(student.id)}
                        className="h-4 w-4 shrink-0 accent-zinc-950"
                      />

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-bg">
                        {student.studentPhoto ? (
                          <img
                            src={student.studentPhoto}
                            alt={student.studentName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <User
                            size={19}
                            className="text-brand-muted"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-brand-dark">
                          {student.studentName}
                        </p>

                        <p className="mt-1 text-[11px] text-brand-muted">
                          ID: {student.studentCode}
                        </p>
                      </div>

                      <div className="hidden text-right sm:block">
                        <p className="text-xs font-medium text-foreground">
                          {student.batchName}
                        </p>

                        <p className="mt-1 text-[10px] text-brand-muted">
                          {student.className}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}

            {/* FOOTER */}

            <div className="flex flex-col justify-between gap-3 border-t border-brand-border bg-brand-bg p-5 sm:flex-row sm:items-center">
              <p className="text-xs text-brand-muted">
                {selectedStudents.length} student(s) selected for ID cards.
              </p>

              <button
                onClick={handleGenerate}
                disabled={selectedStudents.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-dark px-5 py-3 text-xs font-semibold text-white hover:bg-brand-dark-hover disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Printer size={15} />
                Generate ID Cards
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* ======================================================
          PRINT DOCUMENT
      ====================================================== */}

      <div id="id-card-print-root" className="print-root">
        {printPages.map((pageStudents, pageIndex) => (
          <div className="print-page" key={pageIndex}>
            {pageStudents.map((student) => (
              <div className="id-card" key={student.id}>
                <div className="card-header">
                  <div className="card-logo">
                    {instituteLogo ? (
                      <img
                        src={instituteLogo}
                        alt={`${instituteName} logo`}
                      />
                    ) : (
                      <GraduationCap size={23} />
                    )}
                  </div>

                  <div className="card-institution">
                    <div className="institution-name">
                      {instituteName}
                    </div>

                    <div className="institution-subtitle">
                      STUDENT IDENTITY CARD
                    </div>
                  </div>
                </div>

                <div className="card-content">
                  <div className="card-photo">
                    {student.studentPhoto ? (
                      <img
                        src={student.studentPhoto}
                        alt={student.studentName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User size={34} />
                    )}
                  </div>

                  <div className="card-information">
                    {visibleFields.map((fieldId) => {
                      const field = fields.find(
                        (item) => item.id === fieldId,
                      );

                      return (
                        <div className="card-field" key={fieldId}>
                          <span className="card-label">
                            {field?.label}
                          </span>

                          <span className="card-value">
                            {getFieldValue(student, fieldId)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="card-footer">
                  STUDENT IDENTITY CARD
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* ======================================================
          PRINT STYLES
      ====================================================== */}

      <style jsx global>{`
        .print-root {
          display: none;
        }

        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }

          html,
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          body * {
            visibility: hidden !important;
          }

          #id-card-print-root,
          #id-card-print-root * {
            visibility: visible !important;
          }

          #id-card-print-root {
            display: block !important;
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }

          .print-page {
            width: 190mm;
            min-height: 277mm;
            display: grid;
            grid-template-columns: repeat(2, 85.6mm);
            grid-auto-rows: 54mm;
            gap: 4mm;
            justify-content: center;
            align-content: start;
            page-break-after: always;
            break-after: page;
          }

          .print-page:last-child {
            page-break-after: auto;
            break-after: auto;
          }

          .id-card {
            width: 85.6mm;
            height: 54mm;
            box-sizing: border-box;
            overflow: hidden;
            border: 0.3mm solid #d4d4d8;
            border-radius: 2mm;
            background: white;
            color: #18181b;
            display: flex;
            flex-direction: column;
            break-inside: avoid;
          }

          .card-header {
            height: 13mm;
            min-height: 13mm;
            display: flex;
            align-items: center;
            gap: 3mm;
            padding: 2mm 3mm;
            background: #18181b;
            color: white;
          }

          .card-logo {
            width: 9mm;
            height: 9mm;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            border-radius: 1mm;
            background: #3f3f46;
            color: white;
          }

          .card-logo img {
            width: 100%;
            height: 100%;
            object-fit: contain;
          }

          .card-institution {
            min-width: 0;
            overflow: hidden;
          }

          .institution-name {
            font-size: 8pt;
            font-weight: 800;
            line-height: 1.2;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .institution-subtitle {
            margin-top: 0.5mm;
            font-size: 5pt;
            letter-spacing: 1px;
            color: #d4d4d8;
          }

          .card-content {
            display: flex;
            flex: 1;
            min-height: 0;
            gap: 3mm;
            padding: 3mm;
          }

          .card-photo {
            width: 17mm;
            height: 22mm;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            background: #f4f4f5;
            border: 0.3mm solid #e4e4e7;
            color: #a1a1aa;
          }

          .card-photo img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .card-information {
            flex: 1;
            min-width: 0;
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 1.2mm;
            overflow: hidden;
          }

          .card-field {
            display: flex;
            flex-direction: column;
            min-width: 0;
            line-height: 1.15;
          }

          .card-label {
            font-size: 5pt;
            color: #71717a;
            text-transform: uppercase;
          }

          .card-value {
            font-size: 7pt;
            font-weight: 700;
            overflow-wrap: anywhere;
          }

          .card-footer {
            padding: 1.5mm;
            text-align: center;
            border-top: 0.2mm solid #e4e4e7;
            background: #fafafa;
            font-size: 5pt;
            font-weight: 600;
            letter-spacing: 0.5px;
          }
        }
      `}</style>
    </>
  );
};

export default IdCards;
