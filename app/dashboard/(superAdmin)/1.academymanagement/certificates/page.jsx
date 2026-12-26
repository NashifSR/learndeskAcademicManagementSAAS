
"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  Search,
  RefreshCw,
  AlertCircle,
  User,
  Eye,
  X,
  Printer,
  GraduationCap,
} from "lucide-react";

import useAssets from "@/API/useAssets";

const LIST_QUERY = Object.freeze({
  pagination: Object.freeze({ page: 1, limit: 100 }),
  requireAuth: true,
});

// ------------------------------------------------------------
// HELPERS
// ------------------------------------------------------------

const getData = (item) => {
  if (!item || typeof item !== "object") return {};

  return item.data &&
    typeof item.data === "object" &&
    !Array.isArray(item.data)
    ? item.data
    : item;
};

const getId = (item) =>
  String(item?.id ?? item?._id ?? "").trim();

const getInstitutionName = (data) =>
  data?.companyName ||
  data?.institutionName ||
  data?.name ||
  data?.businessName ||
  "Institution Name";

const getLogo = (value) => {
  if (typeof value === "string") return value;

  return value?.url || value?.secure_url || null;
};

const formatDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

// ------------------------------------------------------------
// PAGE
// ------------------------------------------------------------

const Certificates = () => {
  const {
    assets: enrollments = [],
    loading: enrollmentsLoading,
    error: enrollmentsError,
    getAssets: refreshEnrollments,
  } = useAssets({ type: "admissions", ...LIST_QUERY });

  const {
    assets: studentProfiles = [],
    loading: studentsLoading,
    error: studentsError,
    getAssets: refreshStudents,
  } = useAssets({ type: "student", ...LIST_QUERY });

  const {
    assets: batches = [],
    loading: batchesLoading,
    error: batchesError,
    getAssets: refreshBatches,
  } = useAssets({ type: "batches", ...LIST_QUERY });

  // Actual institution profile
  const {
    assets: rawProfiles = [],
    loading: profileLoading,
    error: profileError,
    getAssets: refreshProfiles,
  } = useAssets({
    type: "business_profile",
    ...LIST_QUERY,
  });

  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  // ------------------------------------------------------------
  // INSTITUTION PROFILE
  // ------------------------------------------------------------

  const institution = useMemo(() => {
    const profile = rawProfiles[0] || null;
    return getData(profile);
  }, [rawProfiles]);

  const institutionName = getInstitutionName(institution);
  const institutionLogo = getLogo(institution.institutionLogo);

  // ------------------------------------------------------------
  // LOOKUP MAPS
  // ------------------------------------------------------------

  const studentMap = useMemo(
    () =>
      new Map(
        studentProfiles
          .map((student) => [getId(student), student])
          .filter(([id]) => Boolean(id))
      ),
    [studentProfiles]
  );

  const batchMap = useMemo(
    () =>
      new Map(
        batches
          .map((batch) => [getId(batch), batch])
          .filter(([id]) => Boolean(id))
      ),
    [batches]
  );

  // ------------------------------------------------------------
  // BUILD STUDENT ROWS
  // ------------------------------------------------------------

  const studentRows = useMemo(() => {
    return enrollments.map((enrollment, index) => {
      const enrollmentId = getId(enrollment);
      const data = getData(enrollment);

      const studentId = String(data.studentId || "");
      const batchId = String(data.batchId || "");

      const profileData = getData(studentMap.get(studentId));
      const batchData = getData(batchMap.get(batchId));

      return {
        key: enrollmentId || `row-${index}`,
        enrollmentId,
        studentId,

        studentName:
          profileData.name ||
          data.studentName ||
          "Unnamed Student",

        studentCode:
          profileData.studentId ||
          data.studentCode ||
          "—",

        className:
          batchData.className ||
          data.className ||
          "—",

        batchName:
          batchData.batchName ||
          data.batchName ||
          "Unknown Batch",

        enrollmentStatus: String(
          data.status || "enrolled"
        ).toLowerCase(),
      };
    });
  }, [enrollments, studentMap, batchMap]);

  // ------------------------------------------------------------
  // SEARCH
  // ------------------------------------------------------------

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return studentRows;

    return studentRows.filter((row) =>
      [
        row.studentName,
        row.studentCode,
        row.className,
        row.batchName,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [studentRows, search]);

  // ------------------------------------------------------------
  // REFRESH
  // ------------------------------------------------------------

  const handleRefresh = async () => {
    await Promise.all([
      refreshEnrollments?.(),
      refreshStudents?.(),
      refreshBatches?.(),
      refreshProfiles?.(),
    ]);
  };

  // ------------------------------------------------------------
  // LOADING AND ERRORS
  // ------------------------------------------------------------

  const loading =
    enrollmentsLoading ||
    studentsLoading ||
    batchesLoading ||
    profileLoading;

  const error =
    enrollmentsError ||
    studentsError ||
    batchesError ||
    profileError;

  // ------------------------------------------------------------
  // UI
  // ------------------------------------------------------------

  return (
    <div className="page-container mx-auto min-h-screen max-w-7xl space-y-6 bg-brand-bg">

      {/* HEADER */}
      <div className="card page-header mb-0">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-dark text-white">
            <Award size={20} />
          </div>

          <div>
            <h1 className="page-title">
              Certificates
            </h1>

            <p className="page-description">
              Generate and print certificates for enrolled students.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="btn btn-secondary"
        >
          <RefreshCw
            size={14}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="error-message flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs">
          <AlertCircle size={16} />
          <span>
            {error?.message || "Failed to load records."}
          </span>
        </div>
      )}

      {/* SEARCH */}
      <div className="card p-4">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student name, ID, class, or batch..."
            className="input pl-9 pr-3"
          />
        </div>
      </div>

      {/* STUDENT LIST */}
      <div className="card overflow-hidden p-0">

        <div className="border-b border-brand-border px-5 py-4">
          <h2 className="section-title mb-0 text-sm font-bold">
            Students
          </h2>

          <p className="page-description mt-0.5 text-[11px]">
            Showing {filteredRows.length} of {studentRows.length} enrolled students
          </p>
        </div>

        {loading && studentRows.length === 0 ? (
          <div className="empty-state flex items-center justify-center gap-2 text-xs">
            <RefreshCw size={15} className="animate-spin" />
            Loading students...
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="empty-state">
            <User size={28} className="mx-auto mb-2 text-brand-muted/50" />

            <p className="text-sm font-semibold text-foreground">
              No students found
            </p>

            <p className="mt-1 text-xs text-brand-muted">
              Try adjusting your search.
            </p>
          </div>
        ) : (
          <div className="table-container rounded-none border-0">
            <table className="table min-w-[760px]">

              <thead className="text-[10px] uppercase tracking-wider">
                <tr>
                  <th>Student</th>
                  <th>Class / Batch</th>
                  <th>Enrollment</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-brand-border text-xs">
                {filteredRows.map((row) => (
                  <tr key={row.key} className="hover:bg-brand-bg/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-brand-dark">
                        {row.studentName}
                      </p>

                      <p className="text-[11px] text-brand-muted">
                        {row.studentCode}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 text-foreground">
                      <p className="font-medium">
                        {row.className}
                      </p>

                      <p className="text-[11px] text-brand-muted">
                        {row.batchName}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full bg-brand-bg px-2.5 py-0.5 text-[11px] font-medium capitalize text-foreground">
                        {row.enrollmentStatus}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedStudent(row)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-brand-dark px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-brand-dark-hover"
                      >
                        <Eye size={13} />
                        Get Certificate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </div>

      {/* CERTIFICATE MODAL */}
      {selectedStudent && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/60 p-3 sm:p-6">

          <div className="flex max-h-[95vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-brand-card shadow-2xl">

            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-brand-border px-5 py-3">
              <div>
                <h2 className="text-sm font-bold text-brand-dark">
                  Certificate Preview
                </h2>

                <p className="text-[11px] text-brand-muted">
                  {selectedStudent.studentName}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-lg bg-brand-dark px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-dark-hover"
                >
                  <Printer size={14} />
                  Print / Save PDF
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="rounded-lg p-2 text-brand-muted hover:bg-brand-bg hover:text-brand-dark"
                  aria-label="Close certificate preview"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* CERTIFICATE PREVIEW */}
            <div className="overflow-auto bg-brand-bg p-4 sm:p-8">

              <div className="certificate-print-area mx-auto aspect-[1.414/1] w-full max-w-[1050px] bg-brand-card p-3 shadow-lg sm:p-5">

                <div className="flex h-full flex-col items-center justify-between border-[5px] border-double border-amber-700 p-5 text-center text-brand-dark sm:p-10">

                  {/* INSTITUTION HEADER */}
                  <div className="w-full">

                    {institutionLogo ? (
                      <img
                        src={institutionLogo}
                        alt={`${institutionName} logo`}
                        className="mx-auto h-16 max-w-[180px] object-contain"
                      />
                    ) : (
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-amber-700 text-amber-800">
                        <GraduationCap size={30} />
                      </div>
                    )}

                    <h2 className="mt-3 text-sm font-bold uppercase tracking-[0.2em] text-foreground sm:text-lg">
                      {institutionName}
                    </h2>

                    {institution.headquartersAddress && (
                      <p className="mx-auto mt-1 max-w-xl text-[10px] text-brand-muted sm:text-xs">
                        {institution.headquartersAddress}
                      </p>
                    )}

                    {(institution.eiinNumber ||
                      institution.registrationNumber) && (
                      <p className="mt-1 text-[9px] text-brand-muted sm:text-[10px]">
                        {institution.eiinNumber
                          ? `EIIN: ${institution.eiinNumber}`
                          : `Registration: ${institution.registrationNumber}`}
                      </p>
                    )}

                    <div className="mx-auto mt-3 h-px w-1/3 bg-amber-700" />
                  </div>

                  {/* MAIN TITLE */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-800 sm:text-sm">
                      Certificate
                    </p>

                    <h1 className="font-serif text-3xl font-bold text-brand-dark sm:text-5xl">
                      Certificate of Achievement
                    </h1>

                    <p className="mt-4 text-sm italic text-brand-muted sm:text-base">
                      This certificate is proudly presented to
                    </p>

                    <h2 className="mt-3 border-b-2 border-amber-700 px-5 pb-2 font-serif text-2xl font-bold text-brand-dark sm:text-4xl">
                      {selectedStudent.studentName}
                    </h2>
                  </div>

                  {/* COURSE DETAILS */}
                  <div className="max-w-2xl space-y-3">
                    <p className="text-xs leading-relaxed text-brand-muted sm:text-base">
                      In recognition of participation in the following
                      training program:
                    </p>

                    <h3 className="text-lg font-bold text-brand-dark sm:text-2xl">
                      {selectedStudent.className}
                    </h3>

                    <p className="text-xs text-brand-muted sm:text-sm">
                      Batch: {selectedStudent.batchName}
                    </p>

                    <p className="text-[10px] text-brand-muted sm:text-xs">
                      Student ID: {selectedStudent.studentCode}
                    </p>
                  </div>

                  {/* FOOTER */}
                  <div className="flex w-full items-end justify-between gap-5 px-2 sm:px-8">

                    <div className="text-center">
                      <p className="mb-2 text-xs font-semibold">
                        {formatDate(new Date())}
                      </p>

                      <div className="w-32 border-t border-brand-muted/50 sm:w-44" />

                      <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
                        Date
                      </p>
                    </div>

                    <div className="text-center">
                      <div className="mb-2 h-6" />

                      <div className="w-32 border-t border-brand-muted/50 sm:w-44" />

                      <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
                        Authorized Signature
                      </p>
                    </div>

                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRINT STYLES */}
      <style jsx global>{`
        @page {
          size: A4 landscape;
          margin: 0;
        }

        @media print {
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          body * {
            visibility: hidden !important;
          }

          .certificate-print-area,
          .certificate-print-area * {
            visibility: visible !important;
          }

          .certificate-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 297mm !important;
            height: 210mm !important;
            max-width: none !important;
            aspect-ratio: auto !important;
            padding: 8mm !important;
            margin: 0 !important;
            box-shadow: none !important;
            background: white !important;
            print-color-adjust: exact !important;
            -webkit-print-color-adjust: exact !important;
          }

          .certificate-print-area > div {
            height: 100% !important;
          }
        }
      `}</style>

    </div>
  );
};

export default Certificates;
