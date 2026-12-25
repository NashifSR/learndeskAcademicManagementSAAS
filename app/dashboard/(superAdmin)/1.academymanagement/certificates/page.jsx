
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
    <div className="mx-auto min-h-screen max-w-7xl space-y-6 bg-zinc-50 p-4 sm:p-6">

      {/* HEADER */}
      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 text-white">
            <Award size={20} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
              Certificates
            </h1>

            <p className="mt-0.5 text-xs text-zinc-500">
              Generate and print certificates for enrolled students.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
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
        <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
          <AlertCircle size={16} />
          <span>
            {error?.message || "Failed to load records."}
          </span>
        </div>
      )}

      {/* SEARCH */}
      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student name, ID, class, or batch..."
            className="w-full rounded-lg border border-zinc-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-zinc-400"
          />
        </div>
      </div>

      {/* STUDENT LIST */}
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">

        <div className="border-b border-zinc-100 px-5 py-4">
          <h2 className="text-sm font-bold text-zinc-900">
            Students
          </h2>

          <p className="mt-0.5 text-[11px] text-zinc-500">
            Showing {filteredRows.length} of {studentRows.length} enrolled students
          </p>
        </div>

        {loading && studentRows.length === 0 ? (
          <div className="flex items-center justify-center gap-2 p-12 text-xs text-zinc-500">
            <RefreshCw size={15} className="animate-spin" />
            Loading students...
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="p-12 text-center">
            <User size={28} className="mx-auto mb-2 text-zinc-300" />

            <p className="text-sm font-semibold text-zinc-800">
              No students found
            </p>

            <p className="mt-1 text-xs text-zinc-500">
              Try adjusting your search.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">

              <thead className="bg-zinc-50 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                <tr className="border-b border-zinc-200">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Class / Batch</th>
                  <th className="px-4 py-3">Enrollment</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-100 text-xs">
                {filteredRows.map((row) => (
                  <tr key={row.key} className="hover:bg-zinc-50/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-zinc-900">
                        {row.studentName}
                      </p>

                      <p className="text-[11px] text-zinc-400">
                        {row.studentCode}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 text-zinc-700">
                      <p className="font-medium">
                        {row.className}
                      </p>

                      <p className="text-[11px] text-zinc-400">
                        {row.batchName}
                      </p>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium capitalize text-zinc-700">
                        {row.enrollmentStatus}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedStudent(row)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-zinc-800"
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
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6">

          <div className="flex max-h-[95vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl">

            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3">
              <div>
                <h2 className="text-sm font-bold text-zinc-900">
                  Certificate Preview
                </h2>

                <p className="text-[11px] text-zinc-500">
                  {selectedStudent.studentName}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
                >
                  <Printer size={14} />
                  Print / Save PDF
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                  aria-label="Close certificate preview"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* CERTIFICATE PREVIEW */}
            <div className="overflow-auto bg-zinc-100 p-4 sm:p-8">

              <div className="certificate-print-area mx-auto aspect-[1.414/1] w-full max-w-[1050px] bg-white p-3 shadow-lg sm:p-5">

                <div className="flex h-full flex-col items-center justify-between border-[5px] border-double border-amber-700 p-5 text-center text-zinc-900 sm:p-10">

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

                    <h2 className="mt-3 text-sm font-bold uppercase tracking-[0.2em] text-zinc-800 sm:text-lg">
                      {institutionName}
                    </h2>

                    {institution.headquartersAddress && (
                      <p className="mx-auto mt-1 max-w-xl text-[10px] text-zinc-500 sm:text-xs">
                        {institution.headquartersAddress}
                      </p>
                    )}

                    {(institution.eiinNumber ||
                      institution.registrationNumber) && (
                      <p className="mt-1 text-[9px] text-zinc-500 sm:text-[10px]">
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

                    <h1 className="font-serif text-3xl font-bold text-zinc-900 sm:text-5xl">
                      Certificate of Achievement
                    </h1>

                    <p className="mt-4 text-sm italic text-zinc-500 sm:text-base">
                      This certificate is proudly presented to
                    </p>

                    <h2 className="mt-3 border-b-2 border-amber-700 px-5 pb-2 font-serif text-2xl font-bold text-zinc-900 sm:text-4xl">
                      {selectedStudent.studentName}
                    </h2>
                  </div>

                  {/* COURSE DETAILS */}
                  <div className="max-w-2xl space-y-3">
                    <p className="text-xs leading-relaxed text-zinc-600 sm:text-base">
                      In recognition of participation in the following
                      training program:
                    </p>

                    <h3 className="text-lg font-bold text-zinc-900 sm:text-2xl">
                      {selectedStudent.className}
                    </h3>

                    <p className="text-xs text-zinc-600 sm:text-sm">
                      Batch: {selectedStudent.batchName}
                    </p>

                    <p className="text-[10px] text-zinc-500 sm:text-xs">
                      Student ID: {selectedStudent.studentCode}
                    </p>
                  </div>

                  {/* FOOTER */}
                  <div className="flex w-full items-end justify-between gap-5 px-2 sm:px-8">

                    <div className="text-center">
                      <p className="mb-2 text-xs font-semibold">
                        {formatDate(new Date())}
                      </p>

                      <div className="w-32 border-t border-zinc-500 sm:w-44" />

                      <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                        Date
                      </p>
                    </div>

                    <div className="text-center">
                      <div className="mb-2 h-6" />

                      <div className="w-32 border-t border-zinc-500 sm:w-44" />

                      <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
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
