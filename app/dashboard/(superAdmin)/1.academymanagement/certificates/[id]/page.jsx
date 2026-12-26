"use client";

import React, { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Loader2,
  Printer,
  AlertCircle,
} from "lucide-react";

import useAssets from "@/API/useAssets";

const LIST_QUERY = Object.freeze({
  pagination: Object.freeze({ page: 1, limit: 100 }),
  requireAuth: true,
});

const getData = (item) => {
  if (!item || typeof item !== "object") return {};
  return item.data && typeof item.data === "object" && !Array.isArray(item.data)
    ? item.data
    : item;
};

const getId = (item) => String(item?.id ?? item?._id ?? "").trim();

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const IssueCertificate = () => {
  const router = useRouter();
  const params = useParams();
  // Works whether your dynamic folder is [id], [enrollmentId], or [studentId]
  const targetId = String(
    params?.id || params?.enrollmentId || params?.studentId || ""
  ).trim();

  const {
    assets: enrollments = [],
    loading: enrollmentsLoading,
    error: enrollmentsError,
  } = useAssets({ type: "admissions", ...LIST_QUERY });

  const {
    assets: students = [],
    loading: studentsLoading,
  } = useAssets({ type: "student", ...LIST_QUERY });

  const {
    assets: batches = [],
    loading: batchesLoading,
  } = useAssets({ type: "batches", ...LIST_QUERY });

  const {
    assets: profiles = [],
    loading: profileLoading,
  } = useAssets({ type: "business_profile", ...LIST_QUERY });

  const {
    assets: certificates = [],
    loading: certsLoading,
    getAssets: refreshCerts,
    createAsset: createCertificate,
  } = useAssets({ type: "certificates", ...LIST_QUERY });

  const [certificateNo, setCertificateNo] = useState(
    () => `CERT-${Date.now().toString().slice(-6)}`
  );
  const [issueDate, setIssueDate] = useState(() =>
    new Date().toISOString().split("T")[0]
  );
  const [title, setTitle] = useState("Certificate of Completion");
  const [remarks, setRemarks] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Match enrollment by enrollment ID or student ID
  const enrollment = useMemo(() => {
    return (
      enrollments.find((e) => getId(e) === targetId) ||
      enrollments.find((e) => String(getData(e).studentId || "") === targetId) ||
      null
    );
  }, [enrollments, targetId]);

  const enrollmentData = getData(enrollment);

  const student = useMemo(() => {
    const sid = String(enrollmentData.studentId || targetId);
    return students.find((s) => getId(s) === sid) || null;
  }, [students, enrollmentData.studentId, targetId]);

  const batch = useMemo(() => {
    const bid = String(enrollmentData.batchId || "");
    return batches.find((b) => getId(b) === bid) || null;
  }, [batches, enrollmentData.batchId]);

  const studentData = getData(student);
  const batchData = getData(batch);
  const profileData = getData(profiles[0]);

  const instituteName =
    profileData.companyName ||
    profileData.institutionName ||
    profileData.name ||
    "Our Institute";

  const studentName =
    studentData.name || enrollmentData.studentName || "Unnamed Student";
  const studentCode =
    studentData.studentId || enrollmentData.studentCode || "—";
  const className =
    batchData.className || enrollmentData.className || "—";
  const batchName =
    batchData.batchName || enrollmentData.batchName || "—";

  // Check if a certificate already exists for this enrollment
  const existingCert = useMemo(() => {
    const eid = getId(enrollment);
    return (
      certificates.find((c) => {
        const d = getData(c);
        return (eid && d.enrollmentId === eid) || (targetId && d.studentId === targetId);
      }) || null
    );
  }, [certificates, enrollment, targetId]);

  const existingCertData = getData(existingCert);

  const displayCertNo = existingCertData.certificateNo || certificateNo;
  const displayIssueDate = existingCertData.issueDate || issueDate;
  const displayTitle = existingCertData.title || title;
  const displayRemarks = existingCertData.remarks ?? remarks;

  const handleIssue = async (e) => {
    e.preventDefault();
    if (!createCertificate || existingCert) return;

    setSaving(true);
    setSaveError("");
    try {
      await createCertificate({
        data: {
          certificateNo: certificateNo.trim(),
          title: title.trim() || "Certificate of Completion",
          enrollmentId: getId(enrollment),
          studentId: String(enrollmentData.studentId || getId(student) || ""),
          studentName,
          studentCode,
          batchId: String(enrollmentData.batchId || getId(batch) || ""),
          batchName,
          className,
          issueDate,
          remarks: remarks.trim(),
          status: "issued",
        },
      });
      await refreshCerts?.();
    } catch (err) {
      setSaveError(err?.message || "Failed to issue certificate.");
    } finally {
      setSaving(false);
    }
  };

  const loading =
    enrollmentsLoading ||
    studentsLoading ||
    batchesLoading ||
    profileLoading ||
    certsLoading;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-bg text-xs text-brand-muted">
        <Loader2 size={18} className="mr-2 animate-spin" />
        Loading certificate details...
      </div>
    );
  }

  if (enrollmentsError || (!enrollment && !student)) {
    return (
      <div className="min-h-screen bg-brand-bg p-6">
        <div className="mx-auto max-w-xl rounded-xl border border-red-200 bg-brand-card p-6 text-center">
          <AlertCircle size={28} className="mx-auto mb-2 text-red-500" />
          <p className="text-sm font-semibold text-brand-dark">
            Student record not found
          </p>
          <p className="mt-1 text-xs text-brand-muted">
            {enrollmentsError?.message ||
              "Could not find an enrollment or student matching this ID."}
          </p>
          <button
            type="button"
            onClick={() => router.back()}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-brand-dark px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark-hover"
          >
            <ArrowLeft size={14} />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-6xl space-y-6 bg-brand-bg p-4 sm:p-6 print:bg-brand-card print:p-0">
      {/* Top Bar (Hidden when printing) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-border bg-brand-card p-4 shadow-sm print:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border px-3 py-2 text-xs font-semibold text-foreground hover:bg-brand-bg"
          >
            <ArrowLeft size={14} />
            Back
          </button>
          <div>
            <h1 className="text-base font-bold text-brand-dark">
              {existingCert ? "Certificate Issued" : "Issue Certificate"}
            </h1>
            <p className="text-[11px] text-brand-muted">
              {studentName} ({studentCode})
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-dark px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark-hover"
        >
          <Printer size={14} />
          Print Certificate
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 print:block">
        {/* Form Panel (Hidden when printing) */}
        <form
          onSubmit={handleIssue}
          className="space-y-4 rounded-xl border border-brand-border bg-brand-card p-5 shadow-sm lg:col-span-1 print:hidden"
        >
          <div className="flex items-center gap-2 border-b border-brand-border pb-3">
            <Award size={18} className="text-foreground" />
            <h2 className="text-sm font-bold text-brand-dark">
              Certificate Settings
            </h2>
          </div>

          {existingCert && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
              <CheckCircle2 size={15} />
              Already issued on {formatDate(displayIssueDate)}
            </div>
          )}

          {saveError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {saveError}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-brand-muted">
              Certificate Title
            </label>
            <input
              type="text"
              value={displayTitle}
              onChange={(e) => setTitle(e.target.value)}
              disabled={Boolean(existingCert)}
              className="w-full rounded-lg border border-brand-border px-3 py-2 text-xs outline-none focus:border-brand-muted/50 disabled:bg-brand-bg"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-brand-muted">
              Certificate Number
            </label>
            <input
              type="text"
              required
              value={displayCertNo}
              onChange={(e) => setCertificateNo(e.target.value)}
              disabled={Boolean(existingCert)}
              className="w-full rounded-lg border border-brand-border px-3 py-2 text-xs outline-none focus:border-brand-muted/50 disabled:bg-brand-bg"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-brand-muted">
              Issue Date
            </label>
            <input
              type="date"
              required
              value={displayIssueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              disabled={Boolean(existingCert)}
              className="w-full rounded-lg border border-brand-border px-3 py-2 text-xs outline-none focus:border-brand-muted/50 disabled:bg-brand-bg"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-brand-muted">
              Remarks / Grade (Optional)
            </label>
            <textarea
              rows={3}
              value={displayRemarks}
              onChange={(e) => setRemarks(e.target.value)}
              disabled={Boolean(existingCert)}
              placeholder="e.g. Completed with distinction..."
              className="w-full rounded-lg border border-brand-border px-3 py-2 text-xs outline-none focus:border-brand-muted/50 disabled:bg-brand-bg"
            />
          </div>

          {!existingCert && (
            <button
              type="submit"
              disabled={saving || !createCertificate}
              className="w-full rounded-lg bg-brand-dark px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark-hover disabled:opacity-50"
            >
              {saving ? "Issuing..." : "Save & Issue Certificate"}
            </button>
          )}
        </form>

        {/* Printable Certificate Preview */}
        <div className="rounded-xl border border-brand-border bg-brand-card p-6 shadow-sm lg:col-span-2 print:rounded-none print:border-0 print:p-0 print:shadow-none">
          <div className="relative flex min-h-[480px] flex-col items-center justify-between rounded-lg border-8 border-double border-brand-dark bg-brand-card p-10 text-center">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-muted">
                {instituteName}
              </p>
              <h2 className="font-serif text-3xl font-bold tracking-wide text-brand-dark sm:text-4xl">
                {displayTitle}
              </h2>
            </div>

            <div className="my-8 space-y-4">
              <p className="text-xs uppercase tracking-widest text-brand-muted">
                This is proudly presented to
              </p>
              <p className="border-b-2 border-brand-border px-8 pb-2 font-serif text-3xl font-bold text-brand-dark sm:text-4xl">
                {studentName}
              </p>
              <p className="mx-auto max-w-lg text-sm leading-relaxed text-brand-muted">
                for successfully completing{" "}
                <span className="font-semibold text-brand-dark">{className}</span>
                {batchName !== "—" && (
                  <>
                    {" "}
                    (<span className="font-medium">{batchName}</span>)
                  </>
                )}
                .
              </p>
              {displayRemarks && (
                <p className="mx-auto max-w-md text-xs italic text-brand-muted">
                  “{displayRemarks}”
                </p>
              )}
            </div>

            <div className="grid w-full grid-cols-3 items-end gap-4 pt-6 text-xs text-brand-muted">
              <div className="text-left">
                <p className="font-semibold text-brand-dark">
                  {formatDate(displayIssueDate)}
                </p>
                <p className="mt-1 border-t border-brand-border pt-1 text-[10px] uppercase tracking-wider text-brand-muted">
                  Date Issued
                </p>
              </div>

              <div className="text-center">
                <p className="font-mono text-[11px] font-semibold text-foreground">
                  {displayCertNo}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-wider text-brand-muted">
                  Certificate No.
                </p>
              </div>

              <div className="text-right">
                <p className="font-semibold text-brand-dark">Principal / Director</p>
                <p className="mt-1 border-t border-brand-border pt-1 text-[10px] uppercase tracking-wider text-brand-muted">
                  Authorized Signature
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueCertificate;