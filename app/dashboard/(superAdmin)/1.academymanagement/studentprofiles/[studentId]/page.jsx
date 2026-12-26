"use client";

import React, { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
  ArrowLeft,
  User,
  Phone,
  CalendarDays,
  GraduationCap,
  Users,
  BookOpen,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Clock,
  FileText,
  Pencil,
  X,
  Save,
  Wallet,
  Plus,
  Upload,
  Image as ImageIcon,
  Eye,
  Receipt,
  MapPin,
  FileCheck,
  CheckCircle2,
} from "lucide-react";

import useAssets from "@/API/useAssets";
import StudentEditModal from "./StudentEditModal";

// ============================================================
// HELPERS
// ============================================================

const getId = (item) => String(item?.id || item?._id || "");

const normalizeStatus = (status) =>
  String(status || "unknown").toLowerCase().trim();

const isCurrentEnrollment = (status) =>
  ["active", "enrolled", "running"].includes(normalizeStatus(status));

const getTimestamp = (date) => {
  if (!date) return 0;
  const timestamp = new Date(date).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const getTodayLocal = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return String(date);

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getField = (data, path) => {
  if (!data || !path) return "";

  if (Object.prototype.hasOwnProperty.call(data, path)) {
    return data[path] ?? "";
  }

  return (
    path.split(".").reduce((value, key) => value?.[key], data) ?? ""
  );
};

const formatAddressFields = (data, prefix) => {
  const fields = [
    `${prefix}.houseRoad`,
    `${prefix}.village`,
    `${prefix}.postOffice`,
    `${prefix}.upazila`,
    `${prefix}.district`,
  ];

  return (
    fields.map((field) => getField(data, field)).filter(Boolean).join(", ") ||
    "—"
  );
};

const formatAddress = (address) => {
  if (!address) return "—";
  if (typeof address === "string") return address;

  if (typeof address === "object") {
    return Object.values(address).filter(Boolean).join(", ") || "—";
  }

  return "—";
};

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

const formatCurrency = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;

const getStatusStyle = (status) => {
  const normalized = normalizeStatus(status);

  if (["active", "enrolled"].includes(normalized)) {
    return "bg-green-50 text-green-700";
  }

  if (normalized === "promoted") {
    return "bg-brand-primary/10 text-brand-primary";
  }

  if (normalized === "transferred") {
    return "bg-purple-50 text-purple-700";
  }

  if (normalized === "completed") {
    return "bg-brand-bg text-foreground";
  }

  if (["withdrawn", "cancelled", "canceled"].includes(normalized)) {
    return "bg-red-50 text-red-700";
  }

  return "bg-brand-bg text-brand-muted";
};

const PAYMENT_METHODS = [
  { value: "cash", label: "Cash" },
  { value: "bkash", label: "bKash" },
  { value: "nagad", label: "Nagad" },
  { value: "bank", label: "Bank Transfer" },
  { value: "other", label: "Other" },
];

const getPaymentMethodLabel = (method) =>
  PAYMENT_METHODS.find((item) => item.value === method)?.label ||
  method ||
  "—";

const getStudentName = (data) =>
  data?.studentNameEn || data?.studentNameBn || data?.name || "Unnamed Student";

const getStudentCode = (data) =>
  data?.serialNumber || data?.studentId || data?.formNumber || "—";

// ============================================================
// MAIN COMPONENT
// ============================================================

const StudentProfileDetails = () => {
  const router = useRouter();
  const params = useParams();

  const studentId = String(params.studentId || "");

  // ============================================================
  // DATA: STUDENTS
  // ============================================================

  const {
    assets: studentProfiles = [],
    loading: studentsLoading,
    error: studentsError,
    getAssets: refreshStudents,
    updateAsset,
  } = useAssets({
    type: "student",
    pagination: { page: 1, limit: 100 },
  });

  // ============================================================
  // DATA: ENROLLMENTS
  // ============================================================

  const {
    assets: enrollments = [],
    loading: enrollmentLoading,
    error: enrollmentError,
    getAssets: refreshEnrollments,
  } = useAssets({
    type: "admissions",
    pagination: { page: 1, limit: 100 },
  });

  // ============================================================
  // DATA: BATCHES
  // ============================================================

  const {
    assets: batches = [],
    loading: batchesLoading,
    getAssets: refreshBatches,
  } = useAssets({
    type: "batches",
    pagination: { page: 1, limit: 100 },
  });

  // ============================================================
  // DATA: FEE PAYMENTS
  // ============================================================

  const {
    assets: paymentAssets = [],
    loading: paymentsLoading,
    error: paymentsError,
    getAssets: refreshPayments,
    createAsset: createPayment,
  } = useAssets({
    type: "fee_payments",
    pagination: { page: 1, limit: 100 },
  });

  // ============================================================
  // PROFILE EDIT STATE
  // ============================================================

  const [editOpen, setEditOpen] = useState(false);

  const openEditModal = () => {
    setEditOpen(true);
  };

  // ============================================================
  // PAYMENT FORM STATE
  // ============================================================

  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    paymentDate: getTodayLocal(),
    paymentMethod: "cash",
    note: "",
  });

  const [paymentProof, setPaymentProof] = useState(null);
  const [paymentSubmitting, setPaymentSubmitting] = useState(false);
  const [paymentFormOpen, setPaymentFormOpen] = useState(false);
  const [paymentSubmitError, setPaymentSubmitError] = useState("");
  const [paymentSubmitSuccess, setPaymentSubmitSuccess] = useState("");

  const [proofPreviewOpen, setProofPreviewOpen] = useState(false);
  const [selectedProofUrl, setSelectedProofUrl] = useState("");

  // ============================================================
  // LOADING / ERRORS
  // ============================================================

  const loading = studentsLoading || enrollmentLoading || batchesLoading;

  const error = studentsError || enrollmentError;

  // ============================================================
  // STUDENT LOOKUP
  // ============================================================

  const student = useMemo(() => {
    return studentProfiles.find((item) => getId(item) === studentId) || null;
  }, [studentProfiles, studentId]);

  const studentData = student?.data || {};

  const studentName = getStudentName(studentData);
  const studentCode = getStudentCode(studentData);
  const studentPhotoUrl = getImageUrl(studentData.studentPhoto);

  const batchMap = useMemo(() => {
    return new Map(batches.map((batch) => [getId(batch), batch]));
  }, [batches]);

  // ============================================================
  // STUDENT ENROLLMENTS
  // ============================================================

  const studentEnrollments = useMemo(() => {
    return enrollments
      .filter(
        (enrollment) =>
          String(enrollment?.data?.studentId || "") === studentId,
      )
      .map((enrollment) => {
        const data = enrollment?.data || {};
        const batchId = String(data.batchId || "");
        const batch = batchMap.get(batchId);

        return {
          id: getId(enrollment),
          batchId,

          batchName:
            batch?.data?.batchName || data.batchName || "Unknown Batch",

          batchCode: batch?.data?.batchCode || data.batchCode || "—",

          className: batch?.data?.className || data.className || "—",

          classCode: batch?.data?.classCode || data.classCode || "—",

          admissionDate: data.admissionDate || "",
          status: normalizeStatus(data.status),
          notes: data.notes || "",
          exitDate: data.exitDate || "",
          exitReason: data.exitReason || "",
        };
      })
      .sort(
        (a, b) => getTimestamp(b.admissionDate) - getTimestamp(a.admissionDate),
      );
  }, [enrollments, batchMap, studentId]);

  const currentEnrollment =
    studentEnrollments.find((item) => isCurrentEnrollment(item.status)) ||
    studentEnrollments[0] ||
    null;

  // ============================================================
  // STUDENT PAYMENTS
  // ============================================================

  const studentPayments = useMemo(() => {
    return paymentAssets
      .filter((payment) => String(payment?.data?.studentId || "") === studentId)
      .map((payment) => ({
        id: getId(payment),
        ...payment.data,
      }))
      .sort(
        (a, b) => getTimestamp(b.paymentDate) - getTimestamp(a.paymentDate),
      );
  }, [paymentAssets, studentId]);

  const totalPaid = useMemo(() => {
    return studentPayments.reduce(
      (total, payment) => total + (Number(payment.amount) || 0),
      0,
    );
  }, [studentPayments]);

  // ============================================================
  // PAYMENT FORM HANDLERS
  // ============================================================

  const handlePaymentFormChange = (field, value) => {
    setPaymentForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setPaymentSubmitError("");
    setPaymentSubmitSuccess("");
  };

  const resetPaymentForm = () => {
    setPaymentForm({
      amount: "",
      paymentDate: getTodayLocal(),
      paymentMethod: "cash",
      note: "",
    });

    setPaymentProof(null);
    setPaymentSubmitError("");
    setPaymentSubmitSuccess("");
  };

  const handlePaymentProofChange = (event) => {
    const file = event.target.files?.[0] || null;

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setPaymentSubmitError("Please select an image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setPaymentSubmitError("The proof image must be smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    setPaymentProof(file);
    setPaymentSubmitError("");
    setPaymentSubmitSuccess("");
    event.target.value = "";
  };

  const handleRecordPayment = async (event) => {
    event.preventDefault();

    if (!student) return;

    const amount = Number(paymentForm.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setPaymentSubmitError("Enter a valid payment amount greater than zero.");
      return;
    }

    if (!paymentForm.paymentDate) {
      setPaymentSubmitError("Payment date is required.");
      return;
    }

    if (!paymentForm.paymentMethod) {
      setPaymentSubmitError("Select a payment method.");
      return;
    }

    try {
      setPaymentSubmitting(true);
      setPaymentSubmitError("");
      setPaymentSubmitSuccess("");

      const paymentData = {
        studentId,
        studentName,
        studentCode,
        amount,
        paymentDate: paymentForm.paymentDate,
        paymentMethod: paymentForm.paymentMethod,
        note: paymentForm.note.trim(),
        status: "recorded",
      };

      const formDataToSend = new FormData();

      formDataToSend.append(
        "data",
        JSON.stringify({
          type: "fee_payments",
          data: paymentData,
        }),
      );

      if (paymentProof) {
        formDataToSend.append("proof", paymentProof);
      }

      await createPayment(formDataToSend);
      await refreshPayments();

      resetPaymentForm();
      setPaymentFormOpen(false);
      setPaymentSubmitSuccess("Payment recorded successfully.");
    } catch (err) {
      console.error("Failed to record payment:", err);

      setPaymentSubmitError(
        err?.response?.data?.error ||
          err?.message ||
          "Could not record the payment. Please try again.",
      );
    } finally {
      setPaymentSubmitting(false);
    }
  };

  // ============================================================
  // ACTIONS
  // ============================================================

  const handleRefresh = async () => {
    try {
      await Promise.all([
        refreshStudents(),
        refreshEnrollments(),
        refreshBatches(),
        refreshPayments(),
      ]);
    } catch (err) {
      console.error("Failed to refresh student profile:", err);
    }
  };

  const openBatch = (batchId) => {
    if (!batchId) return;

    router.push(`/dashboard/2.institutemanagement/admissions/${batchId}`);
  };

  const openProof = (url) => {
    if (!url) return;
    setSelectedProofUrl(url);
    setProofPreviewOpen(true);
  };

  // ============================================================
  // DOCUMENTS
  // ============================================================

  const documents = [
    {
      key: "academicCertificate",
      label: "Educational Certificate",
    },
    {
      key: "studentIdCopy",
      label: "Student NID / Birth Certificate Copy",
    },
    {
      key: "guardianNidCopy",
      label: "Guardian NID Copy",
    },
  ];

  const availableDocuments = documents
    .map((document) => ({
      ...document,
      value: studentData[document.key],
      url: getImageUrl(studentData[document.key]),
    }))
    .filter((document) => document.url);

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center gap-3 text-brand-muted">
        <RefreshCw size={20} className="animate-spin" />
        Loading student profile...
      </div>
    );
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (error) {
    return (
      <div className="space-y-4 p-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-brand-muted hover:text-brand-dark"
        >
          <ArrowLeft size={17} />
          Back
        </button>

        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle size={20} />
          Could not load student information.
        </div>

        <button
          onClick={handleRefresh}
          className="rounded-lg border px-4 py-2 text-sm hover:bg-brand-bg"
        >
          Try Again
        </button>
      </div>
    );
  }

  // ============================================================
  // NOT FOUND
  // ============================================================

  if (!student) {
    return (
      <div className="space-y-4 p-6">
        <button
          onClick={() =>
            router.push("/dashboard/2.institutemanagement/studentprofiles")
          }
          className="flex items-center gap-2 text-sm text-brand-muted hover:text-brand-dark"
        >
          <ArrowLeft size={17} />
          Back to Student Profiles
        </button>

        <div className="rounded-xl border bg-brand-card p-12 text-center">
          <User size={40} className="mx-auto mb-3 text-brand-muted/50" />
          <h2 className="font-semibold text-foreground">Student Not Found</h2>
          <p className="mt-1 text-sm text-brand-muted">
            This student profile could not be found.
          </p>
        </div>
      </div>
    );
  }

  // ============================================================
  // DISPLAY VALUES
  // ============================================================

  const presentAddress = formatAddressFields(studentData, "presentAddress");
  const permanentAddress = formatAddressFields(
    studentData,
    "permanentAddress",
  );

  const firstAdmission = [...studentEnrollments].sort(
    (a, b) => getTimestamp(a.admissionDate) - getTimestamp(b.admissionDate),
  )[0];

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            onClick={() =>
              router.push("/dashboard/2.institutemanagement/studentprofiles")
            }
            className="mb-3 flex items-center gap-2 text-sm text-brand-muted hover:text-brand-dark"
          >
            <ArrowLeft size={17} />
            Back to Student Profiles
          </button>

          <h1 className="text-2xl font-bold text-brand-dark">Student Profile</h1>

          <p className="mt-1 text-sm text-brand-muted">
            Student information, enrollment history, and payments.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleRefresh}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-brand-border px-4 py-2 text-sm font-medium hover:bg-brand-bg"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={openEditModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary/90"
          >
            <Pencil size={16} />
            Edit Profile
          </button>
        </div>
      </div>

      {/* STUDENT HEADER */}

      <div className="rounded-xl border bg-brand-card p-5 md:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-brand-border bg-brand-primary/10 text-brand-primary">
            {studentPhotoUrl ? (
              <img
                src={studentPhotoUrl}
                alt={`${studentName}'s photograph`}
                className="h-full w-full object-cover"
              />
            ) : (
              <User size={30} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold text-brand-dark">{studentName}</h2>

            {studentData.studentNameBn && studentData.studentNameEn && (
              <p className="mt-1 text-sm text-brand-muted">
                {studentData.studentNameBn}
              </p>
            )}

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-brand-muted">
              <span>Serial / Roll: {studentCode}</span>
              {studentData.formNumber && (
                <span>Form No.: {studentData.formNumber}</span>
              )}
              {studentData.admissionClass && (
                <span>Admission Class: {studentData.admissionClass}</span>
              )}
            </div>
          </div>

          <div>
            <span
              className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium capitalize ${getStatusStyle(
                currentEnrollment?.status || studentData.status,
              )}`}
            >
              {currentEnrollment
                ? isCurrentEnrollment(currentEnrollment.status)
                  ? "Currently Enrolled"
                  : currentEnrollment.status
                : studentData.status || "No Enrollment"}
            </span>
          </div>
        </div>
      </div>

      {/* SUMMARY */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          icon={<BookOpen size={21} />}
          label="Total Enrollments"
          value={studentEnrollments.length}
          color="blue"
        />

        <SummaryCard
          icon={<GraduationCap size={21} />}
          label="Current / Latest Class"
          value={currentEnrollment?.className || "—"}
          color="green"
        />

        <SummaryCard
          icon={<CalendarDays size={21} />}
          label="First Batch Admission"
          value={formatDate(firstAdmission?.admissionDate)}
          color="purple"
        />

        <SummaryCard
          icon={<Wallet size={21} />}
          label="Total Recorded Payments"
          value={formatCurrency(totalPaid)}
          color="amber"
        />
      </div>

      {/* ADMISSION INFORMATION */}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-brand-card p-5">
          <div className="mb-5 flex items-center gap-2">
            <User size={19} className="text-brand-primary" />
            <h2 className="font-semibold text-brand-dark">Student Information</h2>
          </div>

          <div className="space-y-4">
            <InfoRow
              label="Name (English)"
              value={studentData.studentNameEn || studentData.name}
            />
            <InfoRow label="Name (Bengali)" value={studentData.studentNameBn} />
            <InfoRow
              label="Birth Registration No."
              value={studentData.birthRegNumber}
            />
            <InfoRow
              label="Date of Birth"
              value={formatDate(studentData.dateOfBirth)}
            />
            <InfoRow label="Blood Group" value={studentData.bloodGroup} />
            <InfoRow label="Form Number" value={studentData.formNumber} />
            <InfoRow
              label="Serial / Roll Number"
              value={studentData.serialNumber || studentData.studentId}
            />
            <InfoRow
              label="Admission Class"
              value={studentData.admissionClass}
            />
            <InfoRow
              label="Admission Date"
              value={formatDate(studentData.admissionDate)}
            />

            {studentData.gender && (
              <InfoRow label="Gender" value={studentData.gender} capitalize />
            )}

            {studentData.status && (
              <InfoRow
                label="Profile Status"
                value={studentData.status}
                capitalize
              />
            )}
          </div>
        </div>

        <div className="rounded-xl border bg-brand-card p-5">
          <div className="mb-5 flex items-center gap-2">
            <Users size={19} className="text-brand-primary" />
            <h2 className="font-semibold text-brand-dark">
              Parent & Guardian Information
            </h2>
          </div>

          <div className="space-y-4">
            <InfoRow label="Father's Name" value={studentData.fatherName} />
            <InfoRow
              label="Father's Occupation"
              value={studentData.fatherOccupation}
            />
            <InfoRow
              label="Father's Mobile"
              value={studentData.fatherPhone}
              icon={<Phone size={15} />}
            />

            <div className="border-t" />

            <InfoRow label="Mother's Name" value={studentData.motherName} />
            <InfoRow
              label="Mother's Occupation"
              value={studentData.motherOccupation}
            />
            <InfoRow
              label="Mother's Mobile"
              value={studentData.motherPhone}
              icon={<Phone size={15} />}
            />

            <div className="border-t" />

            <InfoRow label="Guardian's Name" value={studentData.guardianName} />
            <InfoRow
              label="Relationship"
              value={studentData.guardianRelation}
            />
            <InfoRow
              label="Guardian's Mobile"
              value={studentData.guardianPhone}
              icon={<Phone size={15} />}
            />
          </div>
        </div>
      </div>

      {/* ADDRESS INFORMATION */}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-brand-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <MapPin size={19} className="text-brand-primary" />
            <h2 className="font-semibold text-brand-dark">Present Address</h2>
          </div>
          <p className="text-sm leading-7 text-foreground">{presentAddress}</p>
        </div>

        <div className="rounded-xl border bg-brand-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <MapPin size={19} className="text-brand-primary" />
            <h2 className="font-semibold text-brand-dark">Permanent Address</h2>
          </div>
          <p className="text-sm leading-7 text-foreground">{permanentAddress}</p>
        </div>
      </div>

      {/* ADMISSION DOCUMENTS */}

      <div className="rounded-xl border bg-brand-card p-5">
        <div className="mb-4 flex items-center gap-2">
          <FileCheck size={19} className="text-brand-primary" />
          <h2 className="font-semibold text-brand-dark">Admission Documents</h2>
        </div>

        {availableDocuments.length === 0 ? (
          <p className="text-sm text-brand-muted">
            No uploaded admission documents are available.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {availableDocuments.map((document) => (
              <div
                key={document.key}
                className="flex items-center justify-between gap-3 rounded-lg border p-4"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-lg bg-brand-primary/10 p-2.5 text-brand-primary">
                    <FileText size={20} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {document.label}
                    </p>
                    <p className="text-xs text-brand-muted">Uploaded document</p>
                  </div>
                </div>

                <a
                  href={document.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-lg p-2 text-brand-primary hover:bg-brand-primary/10"
                  title="Open document"
                >
                  <ExternalLink size={17} />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DECLARATION */}

      <div className="rounded-xl border bg-brand-card p-5">
        <div className="mb-4 flex items-center gap-2">
          <CheckCircle2 size={19} className="text-brand-primary" />
          <h2 className="font-semibold text-brand-dark">Admission Declaration</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <InfoRow
            label="Guardian Declaration"
            value={
              studentData.declarationAccepted ? "Accepted" : "Not accepted"
            }
          />
          <InfoRow
            label="Verifying Teacher"
            value={studentData.verifyingTeacher}
          />
        </div>
      </div>

      {/* CURRENT / LATEST ENROLLMENT */}

      {currentEnrollment && (
        <div className="rounded-xl border bg-brand-card p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap size={20} className="text-brand-primary" />
              <h2 className="font-semibold text-brand-dark">
                Current / Latest Enrollment
              </h2>
            </div>

            {currentEnrollment.batchId && (
              <button
                onClick={() => openBatch(currentEnrollment.batchId)}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-brand-primary/25 px-3 py-2 text-sm font-medium text-brand-primary hover:bg-brand-primary/10"
              >
                Manage Batch
                <ExternalLink size={15} />
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <InfoBlock label="Class" value={currentEnrollment.className} />
            <InfoBlock label="Batch" value={currentEnrollment.batchName} />
            <InfoBlock label="Batch Code" value={currentEnrollment.batchCode} />
            <InfoBlock
              label="Admission Date"
              value={formatDate(currentEnrollment.admissionDate)}
            />
          </div>
        </div>
      )}

      {/* FEE PAYMENTS */}

      <section className="overflow-hidden rounded-xl border bg-brand-card">
        <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Wallet size={20} className="text-brand-primary" />
              <h2 className="font-semibold text-brand-dark">Fee Payments</h2>
            </div>

            <p className="mt-1 text-xs text-brand-muted">
              Record payments received from this student.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetPaymentForm();
              setPaymentFormOpen((previous) => !previous);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-primary/90"
          >
            {paymentFormOpen ? (
              <>
                <X size={16} />
                Close Form
              </>
            ) : (
              <>
                <Plus size={16} />
                Record Payment
              </>
            )}
          </button>
        </div>

        <div className="grid gap-4 border-b bg-brand-bg p-5 sm:grid-cols-2">
          <div>
            <p className="text-xs text-brand-muted">Total Amount Recorded</p>
            <p className="mt-1 text-2xl font-bold text-brand-dark">
              {formatCurrency(totalPaid)}
            </p>
          </div>

          <div>
            <p className="text-xs text-brand-muted">Number of Transactions</p>
            <p className="mt-1 text-2xl font-bold text-brand-dark">
              {studentPayments.length}
            </p>
          </div>
        </div>

        {paymentSubmitSuccess && (
          <div className="mx-5 mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {paymentSubmitSuccess}
          </div>
        )}

        {/* PAYMENT FORM */}

        {paymentFormOpen && (
          <form
            onSubmit={handleRecordPayment}
            className="space-y-5 border-b bg-brand-card p-5"
          >
            <div>
              <h3 className="font-semibold text-brand-dark">
                Record a New Payment
              </h3>
              <p className="mt-1 text-xs text-brand-muted">
                Enter the received amount and attach proof if available.
              </p>
            </div>

            {paymentSubmitError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                {paymentSubmitError}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <FormField label="Amount (BDT)" required>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={paymentForm.amount}
                  onChange={(event) =>
                    handlePaymentFormChange("amount", event.target.value)
                  }
                  className={inputClass}
                  placeholder="Enter amount"
                />
              </FormField>

              <FormField label="Payment Date" required>
                <input
                  type="date"
                  required
                  value={paymentForm.paymentDate}
                  onChange={(event) =>
                    handlePaymentFormChange("paymentDate", event.target.value)
                  }
                  className={inputClass}
                />
              </FormField>

              <FormField label="Payment Method" required>
                <select
                  required
                  value={paymentForm.paymentMethod}
                  onChange={(event) =>
                    handlePaymentFormChange("paymentMethod", event.target.value)
                  }
                  className={inputClass}
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method.value} value={method.value}>
                      {method.label}
                    </option>
                  ))}
                </select>
              </FormField>

              <div className="sm:col-span-2 lg:col-span-3">
                <FormField label="Payment Note">
                  <textarea
                    rows={2}
                    value={paymentForm.note}
                    onChange={(event) =>
                      handlePaymentFormChange("note", event.target.value)
                    }
                    className={inputClass}
                    placeholder="Optional note or transaction reference..."
                  />
                </FormField>
              </div>

              {/* PAYMENT PROOF */}

              <div className="sm:col-span-2 lg:col-span-3">
                <FormField label="Payment Proof Image">
                  <div className="rounded-xl border border-dashed border-brand-border p-4">
                    {paymentProof ? (
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="rounded-lg bg-brand-primary/10 p-3 text-brand-primary">
                            <ImageIcon size={22} />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">
                              {paymentProof.name}
                            </p>
                            <p className="text-xs text-brand-muted">
                              {(paymentProof.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setPaymentProof(null)}
                          className="self-start rounded-lg border px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 sm:self-auto"
                        >
                          Remove Image
                        </button>
                      </div>
                    ) : (
                      <label className="flex cursor-pointer flex-col items-center justify-center py-5 text-center">
                        <Upload size={25} className="mb-2 text-brand-muted" />
                        <span className="text-sm font-medium text-foreground">
                          Upload payment proof
                        </span>
                        <span className="mt-1 text-xs text-brand-muted">
                          Image files only, maximum 10 MB
                        </span>

                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePaymentProofChange}
                          className="hidden"
                          disabled={paymentSubmitting}
                        />
                      </label>
                    )}
                  </div>
                </FormField>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  resetPaymentForm();
                  setPaymentFormOpen(false);
                }}
                disabled={paymentSubmitting}
                className="rounded-lg border border-brand-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-brand-bg disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={paymentSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {paymentSubmitting ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Recording...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Save Payment
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* PAYMENT HISTORY */}

        <div>
          <div className="border-b px-5 py-3">
            <h3 className="text-sm font-semibold text-foreground">
              Payment History
            </h3>
          </div>

          {paymentsLoading ? (
            <div className="flex items-center justify-center gap-2 p-8 text-sm text-brand-muted">
              <RefreshCw size={16} className="animate-spin" />
              Loading payment records...
            </div>
          ) : paymentsError ? (
            <div className="flex items-center gap-2 p-6 text-sm text-red-600">
              <AlertCircle size={17} />
              Could not load payment records.
            </div>
          ) : studentPayments.length === 0 ? (
            <div className="p-10 text-center">
              <Receipt size={34} className="mx-auto mb-3 text-brand-muted/50" />
              <p className="text-sm font-medium text-foreground">
                No payments recorded
              </p>
              <p className="mt-1 text-xs text-brand-muted">
                Payments recorded for this student will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-bg text-xs uppercase text-brand-muted">
                  <tr>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Method</th>
                    <th className="px-5 py-3">Note</th>
                    <th className="px-5 py-3 text-center">Proof</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-brand-border">
                  {studentPayments.map((payment) => {
                    const proofUrl = getImageUrl(payment.proof);

                    return (
                      <tr key={payment.id} className="hover:bg-brand-bg">
                        <td className="whitespace-nowrap px-5 py-4 text-brand-muted">
                          {formatDate(payment.paymentDate)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-brand-dark">
                          {formatCurrency(payment.amount)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-foreground">
                          {getPaymentMethodLabel(payment.paymentMethod)}
                        </td>

                        <td className="max-w-[220px] px-5 py-4 text-brand-muted">
                          <span className="block truncate">
                            {payment.note || "—"}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-center">
                          {proofUrl ? (
                            <button
                              type="button"
                              onClick={() => openProof(proofUrl)}
                              title="View payment proof"
                              className="inline-flex items-center justify-center rounded-lg p-2 text-brand-primary hover:bg-brand-primary/10"
                            >
                              <Eye size={17} />
                            </button>
                          ) : (
                            <span className="text-brand-muted/50">—</span>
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
      </section>

      {/* ENROLLMENT HISTORY */}

      <div className="overflow-hidden rounded-xl border bg-brand-card">
        <div className="border-b px-5 py-4">
          <div className="flex items-center gap-2">
            <Clock size={19} className="text-brand-primary" />
            <h2 className="font-semibold text-brand-dark">Enrollment History</h2>
          </div>

          <p className="mt-1 text-xs text-brand-muted">
            All enrollment records are retained for the student's history.
          </p>
        </div>

        {studentEnrollments.length === 0 ? (
          <div className="p-10 text-center text-sm text-brand-muted">
            No enrollment records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-bg text-xs uppercase text-brand-muted">
                <tr>
                  <th className="px-5 py-3">Class</th>
                  <th className="px-5 py-3">Batch</th>
                  <th className="px-5 py-3">Admission Date</th>
                  <th className="px-5 py-3">Exit Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-brand-border">
                {studentEnrollments.map((enrollment) => (
                  <tr key={enrollment.id} className="hover:bg-brand-bg">
                    <td className="px-5 py-4 font-medium text-foreground">
                      {enrollment.className}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-foreground">{enrollment.batchName}</p>
                      <p className="mt-1 text-xs text-brand-muted">
                        {enrollment.batchCode}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-brand-muted">
                      {formatDate(enrollment.admissionDate)}
                    </td>

                    <td className="px-5 py-4 text-brand-muted">
                      {formatDate(enrollment.exitDate)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getStatusStyle(
                          enrollment.status,
                        )}`}
                      >
                        {enrollment.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center">
                      {enrollment.batchId ? (
                        <button
                          onClick={() => openBatch(enrollment.batchId)}
                          className="rounded-lg p-2 text-brand-primary hover:bg-brand-primary/10"
                          title="Open batch"
                        >
                          <ExternalLink size={17} />
                        </button>
                      ) : (
                        <span className="text-brand-muted/50">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* NOTES */}

      {studentData.notes && (
        <div className="rounded-xl border bg-brand-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <FileText size={19} className="text-brand-primary" />
            <h2 className="font-semibold text-brand-dark">Notes</h2>
          </div>

          <p className="whitespace-pre-wrap text-sm text-brand-muted">
            {studentData.notes}
          </p>
        </div>
      )}

      {/* EDIT PROFILE MODAL */}

      {editOpen && (
        <StudentEditModal
          studentId={studentId}
          studentData={studentData}
          updateAsset={updateAsset}
          refreshStudents={refreshStudents}
          onClose={() => setEditOpen(false)}
        />
      )}

      {/* PAYMENT PROOF PREVIEW */}

      {proofPreviewOpen && selectedProofUrl && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-brand-dark/80 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setProofPreviewOpen(false);
              setSelectedProofUrl("");
            }
          }}
        >
          <div className="relative max-h-[90vh] max-w-4xl">
            <button
              type="button"
              onClick={() => {
                setProofPreviewOpen(false);
                setSelectedProofUrl("");
              }}
              className="absolute -right-3 -top-3 z-10 rounded-full bg-brand-card p-2 text-foreground shadow hover:bg-brand-bg"
            >
              <X size={20} />
            </button>

            <img
              src={selectedProofUrl}
              alt="Payment proof"
              className="max-h-[85vh] max-w-full rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================
// REUSABLE COMPONENTS
// ============================================================

const inputClass =
  "w-full rounded-lg border border-brand-border px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 disabled:cursor-not-allowed disabled:bg-brand-bg";

const FormField = ({ label, required = false, children }) => (
  <div className="space-y-1.5">
    <label className="block text-sm font-medium text-foreground">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
    {children}
  </div>
);

const InfoRow = ({ label, value, icon, capitalize = false }) => (
  <div className="flex flex-col gap-1 border-b border-brand-border pb-3 sm:flex-row sm:items-start sm:justify-between">
    <span className="text-sm text-brand-muted">{label}</span>

    <span
      className={`flex items-center gap-2 text-sm font-medium text-foreground sm:max-w-[65%] sm:text-right ${
        capitalize ? "capitalize" : ""
      }`}
    >
      {icon}
      {value || "—"}
    </span>
  </div>
);

const InfoBlock = ({ label, value }) => (
  <div className="rounded-lg bg-brand-bg p-4">
    <p className="text-xs text-brand-muted">{label}</p>
    <p className="mt-1 font-semibold text-brand-dark">{value || "—"}</p>
  </div>
);

const SummaryCard = ({ icon, label, value, color = "blue" }) => {
  const colorClasses = {
    blue: "bg-brand-primary/10 text-brand-primary",
    green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-xl border bg-brand-card p-5">
      <div className="flex min-w-0 items-center gap-3">
        <div className={`shrink-0 rounded-lg p-3 ${colorClasses[color]}`}>
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-sm text-brand-muted">{label}</p>
          <p className="mt-1 break-words text-xl font-bold text-brand-dark">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
};

export default StudentProfileDetails;