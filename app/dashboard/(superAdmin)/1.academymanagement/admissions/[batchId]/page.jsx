"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Users,
  UserPlus,
  Search,
  X,
  Loader2,
  AlertCircle,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  ArrowRightLeft,
  UserCog,
  History,
  Ban,
  UserRound,
  Pencil,
  Save,
  CalendarDays,
  Clock,
} from "lucide-react";

import useAssets from "@/API/useAssets";
import ManageStudentModal from "./components/ManageStudentModal";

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

const TERMINAL_STUDENT_STATUSES = [
  "inactive",
  "withdrawn",
  "archived",
  "deleted",
  "cancelled",
  "canceled",
];

const UNAVAILABLE_BATCH_STATUSES = [
  "inactive",
  "cancelled",
  "canceled",
  "completed",
  "closed",
];

const BATCH_STATUSES = ["open", "running", "completed", "closed"];

const getId = (item) =>
  String(item?.id || item?._id || item?.data?.id || item?.data?._id || "");

const getStatus = (record) =>
  String(record?.data?.status || "active")
    .toLowerCase()
    .trim();

const isCurrentEnrollment = (enrollment) =>
  !INACTIVE_STATUSES.includes(getStatus(enrollment));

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

const isStudentEligible = (student) => {
  const status = String(student?.data?.status || "")
    .toLowerCase()
    .trim();

  return !TERMINAL_STUDENT_STATUSES.includes(status);
};

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getStatusStyle = (status) => {
  switch (String(status || "active").toLowerCase()) {
    case "active":
    case "enrolled":
    case "running":
    case "open":
      return "bg-green-50 text-green-700";
    case "promoted":
      return "bg-blue-50 text-blue-700";
    case "completed":
      return "bg-purple-50 text-purple-700";
    case "withdrawn":
    case "cancelled":
    case "canceled":
    case "closed":
      return "bg-red-50 text-red-700";
    case "transferred":
      return "bg-amber-50 text-amber-700";
    default:
      return "bg-zinc-100 text-zinc-600";
  }
};

const getCreatedAssetId = (result) =>
  String(
    result?.id ||
      result?._id ||
      result?.asset?.id ||
      result?.asset?._id ||
      result?.data?.id ||
      result?.data?._id ||
      "",
  );

const getBatchName = (data = {}) =>
  data.batchName || data.name || "Unnamed batch";

const getClassNameFromRecord = (record) =>
  record?.data?.className ||
  record?.data?.name ||
  record?.data?.title ||
  "Unnamed class";

const getTeacherName = (record) =>
  record?.data?.name ||
  record?.data?.fullName ||
  record?.data?.staffName ||
  record?.data?.employeeName ||
  record?.data?.email ||
  "Unnamed staff";

// ============================================================
// COMPONENT
// ============================================================

const ManageBatch = () => {
  const params = useParams();
  const router = useRouter();

  const batchId = params?.batchId;

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditBatchModal, setShowEditBatchModal] = useState(false);

  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [manageEnrollment, setManageEnrollment] = useState(null);
  const [managementAction, setManagementAction] = useState(null);

  const [destinationClassId, setDestinationClassId] = useState("");
  const [destinationBatchId, setDestinationBatchId] = useState("");
  const [actionDate, setActionDate] = useState(getLocalDate());
  const [actionReason, setActionReason] = useState("");

  const [batchForm, setBatchForm] = useState({
    batchName: "",
    batchCode: "",
    classId: "",
    className: "",
    instructor: "",
    instructorId: "",
    startDate: "",
    endDate: "",
    startTime: "",
    endTime: "",
    schedule: "",
    status: "open",
    description: "",
  });

  const [enrollmentError, setEnrollmentError] = useState("");
  const [pageActionError, setPageActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // ============================================================
  // FETCH DATA
  // ============================================================

  const {
    assets: batchRecords,
    loading: batchLoading,
    error: batchError,
    updateAsset: updateBatch,
    getAssets: refreshBatches,
  } = useAssets({
    type: "batches",
    pagination: { page: 1, limit: 1000 },
  });

  console.log("batchRecords", batchError);

  const {
    assets: students,
    loading: studentsLoading,
    error: studentsError,
  } = useAssets({
    type: "student",
    pagination: { page: 1, limit: 1000 },
  });

  const { assets: classRecords, loading: classesLoading } = useAssets({
    type: "class",
    pagination: { page: 1, limit: 1000 },
  });

  const { assets: staffRecords, loading: staffLoading } = useAssets({
    type: "staff",
    pagination: { page: 1, limit: 1000 },
  });

  const {
    assets: allEnrollments,
    loading: enrollmentsLoading,
    error: enrollmentsError,
    createAsset: createEnrollment,
    updateAsset: updateEnrollment,
    getAssets: refreshEnrollments,
  } = useAssets({
    type: "admissions",
    pagination: { page: 1, limit: 1000 },
  });

  // ============================================================
  // CURRENT BATCH
  // ============================================================

  const batch = useMemo(
    () => batchRecords.find((item) => getId(item) === String(batchId)) || null,
    [batchRecords, batchId],
  );

  console.log("Batch lookup:", batch);
  console.log("Batch lookup:", {
    batchId,
    loading: batchLoading,
    error: batchError,
    records: batchRecords.length,
    ids: batchRecords.slice(0, 5).map(getId),
  });

  const batchStatus = String(batch?.data?.status || "open")
    .toLowerCase()
    .trim();

  // ============================================================
  // THIS BATCH'S ENROLLMENT HISTORY
  // ============================================================

  const batchEnrollments = useMemo(
    () =>
      allEnrollments.filter(
        (enrollment) => String(enrollment.data?.batchId) === String(batchId),
      ),
    [allEnrollments, batchId],
  );

  const currentEnrollments = useMemo(
    () => batchEnrollments.filter(isCurrentEnrollment),
    [batchEnrollments],
  );

  const enrollmentStats = useMemo(() => {
    const count = (status) =>
      batchEnrollments.filter((record) => getStatus(record) === status).length;

    return {
      active: currentEnrollments.length,
      total: batchEnrollments.length,
      completed: count("completed"),
      withdrawn: count("withdrawn"),
      promoted: count("promoted"),
      transferred: count("transferred"),
    };
  }, [batchEnrollments, currentEnrollments]);

  // ============================================================
  // STUDENT LOOKUP
  // ============================================================

  const studentById = useMemo(() => {
    const lookup = new Map();

    students.forEach((student) => {
      lookup.set(getId(student), student);
    });

    return lookup;
  }, [students]);

  const enrolledStudents = useMemo(
    () =>
      batchEnrollments
        .map((enrollment) => ({
          ...enrollment,
          student: studentById.get(String(enrollment.data?.studentId)),
        }))
        .filter((enrollment) => enrollment.student),
    [batchEnrollments, studentById],
  );

  // ============================================================
  // AVAILABLE STUDENTS
  // ============================================================

  const availableStudents = useMemo(() => {
    const search = studentSearch.toLowerCase().trim();

    return students.filter((student) => {
      const studentId = getId(student);
      const data = student.data || {};

      if (!isStudentEligible(student)) return false;

      const alreadyHasActiveEnrollment = allEnrollments.some(
        (enrollment) =>
          String(enrollment.data?.studentId) === studentId &&
          isCurrentEnrollment(enrollment),
      );

      if (alreadyHasActiveEnrollment) return false;

      if (!search) return true;

      return [
        data.name,
        data.studentNameEn,
        data.studentNameBn,
        data.studentCode,
        data.serialNumber,
        data.studentId,
        data.formNumber,
        data.admissionNumber,
        data.guardianName,
        data.guardianPhone,
        data.birthRegNumber,
        data.birthRegistrationNumber,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search));
    });
  }, [students, allEnrollments, studentSearch]);

  // ============================================================
  // STUDENT'S COMPLETE ENROLLMENT HISTORY
  // ============================================================

  const selectedStudentHistory = useMemo(() => {
    if (!manageEnrollment) return [];

    const studentId = String(manageEnrollment.data?.studentId);

    return allEnrollments
      .filter((enrollment) => String(enrollment.data?.studentId) === studentId)
      .sort((a, b) => {
        const dateA = a.data?.admissionDate || "";
        const dateB = b.data?.admissionDate || "";
        return dateB.localeCompare(dateA);
      });
  }, [manageEnrollment, allEnrollments]);

  // ============================================================
  // DESTINATION OPTIONS
  // ============================================================

  const destinationBatches = useMemo(() => {
    if (!destinationClassId) return [];

    return batchRecords.filter((item) => {
      const data = item.data || {};
      const status = String(data.status || "open")
        .toLowerCase()
        .trim();

      return (
        String(data.classId) === String(destinationClassId) &&
        !UNAVAILABLE_BATCH_STATUSES.includes(status)
      );
    });
  }, [batchRecords, destinationClassId]);

  const getClassName = (classId) => {
    const record = classRecords.find((item) => getId(item) === String(classId));

    return record ? getClassNameFromRecord(record) : "Unknown class";
  };

  // ============================================================
  // OVERALL STUDENT STATUS
  // ============================================================

  const getStudentOverallStatus = (studentId) => {
    const records = allEnrollments.filter(
      (enrollment) => String(enrollment.data?.studentId) === String(studentId),
    );

    if (records.some(isCurrentEnrollment)) return "Enrolled";

    const hasCompletedEnrollment = records.some(
      (enrollment) => getStatus(enrollment) === "completed",
    );

    const hasPromotedEnrollment = records.some(
      (enrollment) => getStatus(enrollment) === "promoted",
    );

    if (hasCompletedEnrollment || hasPromotedEnrollment) {
      return "Not currently enrolled";
    }

    if (records.length > 0) return "Withdrawn";

    return "Not enrolled";
  };

  // ============================================================
  // EDIT BATCH
  // ============================================================

  const openEditBatchModal = () => {
    if (!batch) return;

    const data = batch.data || {};

    setBatchForm({
      batchName: data.batchName || data.name || "",
      batchCode: data.batchCode || "",
      classId: data.classId || "",
      className: data.className || "",
      instructor: data.instructor || data.instructorName || "",
      instructorId: data.instructorId || "",
      startDate: data.startDate || "",
      endDate: data.endDate || "",
      startTime: data.startTime || "",
      endTime: data.endTime || "",
      schedule: data.schedule || "",
      status: String(data.status || "open").toLowerCase(),
      description: data.description || "",
    });

    setPageActionError("");
    setShowEditBatchModal(true);
  };

  const handleBatchFormChange = (field, value) => {
    setBatchForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSaveBatch = async (event) => {
    event.preventDefault();

    if (!batch || isProcessing) return;

    const batchName = batchForm.batchName.trim();

    if (!batchName) {
      setPageActionError("Batch name is required.");
      return;
    }

    if (
      batchForm.startDate &&
      batchForm.endDate &&
      batchForm.endDate < batchForm.startDate
    ) {
      setPageActionError("End date cannot be earlier than start date.");
      return;
    }

    if (batchForm.status === "completed" && currentEnrollments.length > 0) {
      setPageActionError(
        "This batch still has active students. Complete or move their enrollments before completing the batch.",
      );
      return;
    }

    const selectedClass = classRecords.find(
      (record) => getId(record) === String(batchForm.classId),
    );

    const selectedTeacher = staffRecords.find(
      (record) => getId(record) === String(batchForm.instructorId),
    );

    try {
      setIsProcessing(true);
      setPageActionError("");
      setActionSuccess("");

      const existingData = batch.data || {};

      const updatedData = {
        ...existingData,
        ...batchForm,
        batchName,
        batchCode: batchForm.batchCode.trim(),
        classId: batchForm.classId,
        className: selectedClass
          ? getClassNameFromRecord(selectedClass)
          : batchForm.className || existingData.className || "",
        instructor: selectedTeacher
          ? getTeacherName(selectedTeacher)
          : batchForm.instructor.trim(),
        instructorId: batchForm.instructorId,
        instructorName: selectedTeacher
          ? getTeacherName(selectedTeacher)
          : batchForm.instructor.trim(),
        status: batchForm.status,
      };

      await updateBatch(getId(batch), {
        type: "batches",
        businessType: batch.businessType || "madrasa",
        data: updatedData,
      });

      await refreshBatches();

      setShowEditBatchModal(false);
      setActionSuccess("Batch details updated successfully.");
    } catch (error) {
      console.error("Batch update failed:", error);

      setPageActionError(
        error?.response?.data?.message ||
          error?.message ||
          "Could not update batch.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuickStatusChange = async (status) => {
    if (!batch || isProcessing) return;
    if (!BATCH_STATUSES.includes(status)) return;

    if (status === "completed" && currentEnrollments.length > 0) {
      setPageActionError(
        "This batch still has active students. Complete or move their enrollments before completing the batch.",
      );
      return;
    }

    try {
      setIsProcessing(true);
      setPageActionError("");
      setActionSuccess("");

      await updateBatch(getId(batch), {
        type: "batches",
        businessType: batch.businessType || "madrasa",
        data: {
          ...batch.data,
          status,
        },
      });

      await refreshBatches();

      setActionSuccess(`Batch status changed to ${status}.`);
    } catch (error) {
      console.error("Batch status update failed:", error);

      setPageActionError(
        error?.response?.data?.message ||
          error?.message ||
          "Could not update batch status.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // ============================================================
  // ENROLL STUDENT
  // ============================================================

  const handleEnrollStudent = async (student) => {
    if (!batch || !student || isProcessing) return;

    if (["completed", "closed"].includes(batchStatus)) {
      setEnrollmentError("This batch is not accepting new students.");
      return;
    }

    const studentId = getId(student);

    const hasActiveEnrollment = allEnrollments.some(
      (enrollment) =>
        String(enrollment.data?.studentId) === studentId &&
        isCurrentEnrollment(enrollment),
    );

    if (hasActiveEnrollment) {
      setEnrollmentError(
        "This student already has an active enrollment. Open Manage from their current batch to promote or transfer them.",
      );
      return;
    }

    try {
      setIsProcessing(true);
      setSelectedStudent(student);
      setEnrollmentError("");

      await createEnrollment({
        type: "admissions",
        businessType: "madrasa",
        data: {
          batchId: getId(batch),
          batchName: getBatchName(batch.data),
          classId: batch.data?.classId || "",
          className: batch.data?.className || "",
          studentId,
          studentName: getStudentName(student),
          admissionDate: getLocalDate(),
          status: "active",
          notes: "",
        },
      });

      await refreshEnrollments();

      setSelectedStudent(null);
      setStudentSearch("");
      setShowAddModal(false);
      setActionSuccess("Student enrolled successfully.");
    } catch (error) {
      console.error("Enrollment failed:", error);

      setEnrollmentError(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to enroll student.",
      );

      setSelectedStudent(null);
    } finally {
      setIsProcessing(false);
    }
  };

  // ============================================================
  // OPEN / CLOSE MANAGEMENT MODAL
  // ============================================================

  const openManageModal = (enrollment) => {
    setManageEnrollment(enrollment);
    setManagementAction(null);
    setDestinationClassId("");
    setDestinationBatchId("");
    setActionDate(getLocalDate());
    setActionReason("");
    setPageActionError("");
    setActionSuccess("");
  };

  const closeManageModal = useCallback(() => {
    if (isProcessing) return;

    setManageEnrollment(null);
    setManagementAction(null);
    setDestinationClassId("");
    setDestinationBatchId("");
    setActionReason("");
    setPageActionError("");
    setActionSuccess("");
  }, [isProcessing]);

  const closeAddModal = useCallback(() => {
    if (isProcessing) return;

    setShowAddModal(false);
    setStudentSearch("");
    setEnrollmentError("");
    setSelectedStudent(null);
  }, [isProcessing]);

  // ============================================================
  // COMPLETE / WITHDRAW
  // ============================================================

  const handleCloseEnrollment = async (status) => {
    if (!manageEnrollment || isProcessing) return;
    if (!["completed", "withdrawn"].includes(status)) return;

    try {
      setIsProcessing(true);
      setPageActionError("");
      setActionSuccess("");

      const today = actionDate || getLocalDate();

      await updateEnrollment(getId(manageEnrollment), {
        type: "admissions",
        businessType: "madrasa",
        data: {
          ...manageEnrollment.data,
          status,
          exitDate: today,
          exitReason: actionReason || status,
        },
      });

      await refreshEnrollments();

      setManageEnrollment(null);
      setManagementAction(null);

      setActionSuccess(
        status === "completed"
          ? "Enrollment marked as completed."
          : "Student withdrawn successfully.",
      );
    } catch (error) {
      console.error("Enrollment update failed:", error);

      setPageActionError(
        error?.response?.data?.message ||
          error?.message ||
          "Could not update enrollment.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // ============================================================
  // PROMOTE / TRANSFER
  // ============================================================

  const handlePromoteOrTransfer = async () => {
    if (!manageEnrollment || !destinationBatchId || isProcessing) return;

    if (!actionDate) {
      setPageActionError("Please select an effective date.");
      return;
    }

    const destinationBatch = batchRecords.find(
      (item) => getId(item) === String(destinationBatchId),
    );

    if (!destinationBatch) {
      setPageActionError("Please select a valid destination batch.");
      return;
    }

    const oldData = manageEnrollment.data || {};
    const destinationData = destinationBatch.data || {};
    const destinationStatus = String(destinationData.status || "open")
      .toLowerCase()
      .trim();

    if (UNAVAILABLE_BATCH_STATUSES.includes(destinationStatus)) {
      setPageActionError("The selected destination batch is not available.");
      return;
    }

    if (getId(destinationBatch) === String(oldData.batchId)) {
      setPageActionError(
        "The destination batch must be different from the current batch.",
      );
      return;
    }

    const studentId = String(oldData.studentId);

    const duplicateEnrollment = allEnrollments.some(
      (enrollment) =>
        String(enrollment.data?.studentId) === studentId &&
        String(enrollment.data?.batchId) === getId(destinationBatch) &&
        isCurrentEnrollment(enrollment),
    );

    if (duplicateEnrollment) {
      setPageActionError(
        "This student is already actively enrolled in the selected batch.",
      );
      return;
    }

    const currentClassId = String(oldData.classId || "");
    const nextClassId = String(destinationData.classId || "");

    const isPromotion = currentClassId !== nextClassId;
    const newStatus = isPromotion ? "promoted" : "transferred";
    const today = actionDate;

    try {
      setIsProcessing(true);
      setPageActionError("");
      setActionSuccess("");

      const newEnrollment = await createEnrollment({
        type: "admissions",
        businessType: "madrasa",
        data: {
          batchId: getId(destinationBatch),
          batchName: getBatchName(destinationData),
          classId: nextClassId,
          className: destinationData.className || "",
          studentId,
          studentName: oldData.studentName || "",
          admissionDate: today,
          status: "active",
          notes: isPromotion
            ? "Promoted from previous class."
            : "Transferred from previous batch.",
          previousEnrollmentId: getId(manageEnrollment),
          previousBatchId: String(oldData.batchId || ""),
          previousClassId: currentClassId,
        },
      });

      try {
        await updateEnrollment(getId(manageEnrollment), {
          type: "admissions",
          businessType: "madrasa",
          data: {
            ...oldData,
            status: newStatus,
            exitDate: today,
            exitReason: actionReason || newStatus,
            nextEnrollmentId: getCreatedAssetId(newEnrollment),
            nextBatchId: getId(destinationBatch),
            nextBatchName: getBatchName(destinationData),
            nextClassId,
            nextClassName: destinationData.className || "",
          },
        });

        await refreshEnrollments();

        setManageEnrollment(null);
        setManagementAction(null);

        setActionSuccess(
          isPromotion
            ? "Student promoted successfully. Previous enrollment history has been preserved."
            : "Student transferred successfully. Previous enrollment history has been preserved.",
        );
      } catch (updateError) {
        console.error(
          "New enrollment created, but previous enrollment update failed:",
          updateError,
        );

        await refreshEnrollments();

        setPageActionError(
          "The new enrollment was created, but the previous enrollment could not be updated. Refresh and check both records before taking further action.",
        );
      }
    } catch (error) {
      console.error("Promotion / transfer failed:", error);

      setPageActionError(
        error?.response?.data?.message ||
          error?.message ||
          "Could not promote or transfer student.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // ============================================================
  // KEYBOARD / ESCAPE
  // ============================================================

  useEffect(() => {
    const isAnyModalOpen =
      showAddModal || showEditBatchModal || Boolean(manageEnrollment);

    if (!isAnyModalOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isProcessing) {
        if (showEditBatchModal) {
          setShowEditBatchModal(false);
        } else if (manageEnrollment) {
          closeManageModal();
        } else {
          closeAddModal();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    showAddModal,
    showEditBatchModal,
    manageEnrollment,
    isProcessing,
    closeManageModal,
    closeAddModal,
  ]);

  // ============================================================
  // LOADING / ERROR
  // ============================================================

  if (batchLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <Loader2 className="h-6 w-6 animate-spin text-zinc-500" />
      </div>
    );
  }

  if (batchError || !batch) {
    return (
      <div className="min-h-screen bg-zinc-50 p-6">
        <button
          onClick={() => router.back()}
          className="mb-5 flex items-center gap-2 text-sm text-zinc-600"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="rounded-xl border border-red-200 bg-white p-6 text-sm text-red-600">
          {batchError?.message || "Batch not found."}
        </div>
      </div>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <main className="min-h-screen bg-zinc-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* HEADER */}

        <div>
          <button
            onClick={() => router.back()}
            className="mb-4 flex items-center gap-2 text-xs font-medium text-zinc-500 hover:text-zinc-900"
          >
            <ArrowLeft size={15} />
            Back to Class Admission
          </button>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                <BookOpen size={14} />
                {batch.data?.className || "Class"}
                {batch.data?.batchCode && (
                  <>
                    <span>/</span>
                    {batch.data.batchCode}
                  </>
                )}
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${getStatusStyle(batchStatus)}`}
                >
                  {batchStatus}
                </span>
              </div>

              <h1 className="text-2xl font-bold text-zinc-950">
                {getBatchName(batch.data)}
              </h1>

              <p className="mt-1 text-xs text-zinc-500">
                Manage batch information, students and enrollment history.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={openEditBatchModal}
                disabled={isProcessing}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
              >
                <Pencil size={14} />
                Edit Batch
              </button>

              <button
                onClick={() => {
                  setEnrollmentError("");
                  setShowAddModal(true);
                }}
                disabled={["completed", "closed"].includes(batchStatus)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <UserPlus size={15} />
                Enroll Existing Students
              </button>
            </div>
          </div>
        </div>

        {/* FEEDBACK */}

        {actionSuccess && (
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-800">
            <CheckCircle2 size={15} />
            {actionSuccess}
            <button onClick={() => setActionSuccess("")} className="ml-auto">
              <X size={14} />
            </button>
          </div>
        )}

        {pageActionError && !manageEnrollment && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle size={15} />
            <span>{pageActionError}</span>
            <button onClick={() => setPageActionError("")} className="ml-auto">
              <X size={14} />
            </button>
          </div>
        )}

        {/* BATCH SUMMARY */}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Currently Enrolled",
              value: enrollmentStats.active,
              description: "Active students",
              icon: Users,
            },
            {
              label: "Completed",
              value: enrollmentStats.completed,
              description: "Completed enrollments",
              icon: GraduationCap,
            },
            {
              label: "Withdrawn",
              value: enrollmentStats.withdrawn,
              description: "Withdrawn enrollments",
              icon: Ban,
            },
            {
              label: "Total History",
              value: enrollmentStats.total,
              description: "All enrollment records",
              icon: History,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-zinc-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs text-zinc-500">{item.label}</p>
                  <Icon size={17} className="text-zinc-400" />
                </div>
                <p className="mt-2 text-2xl font-bold text-zinc-950">
                  {item.value}
                </p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* BATCH DETAILS */}

        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-zinc-900">Batch Details</h2>

            <div className="flex items-center gap-2">
              <label className="text-[11px] font-medium text-zinc-500">
                Batch Status
              </label>
              <select
                value={batchStatus}
                disabled={isProcessing}
                onChange={(event) =>
                  handleQuickStatusChange(event.target.value)
                }
                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium capitalize outline-none focus:border-zinc-900 disabled:opacity-50"
              >
                {BATCH_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-5 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="flex items-center gap-1.5 text-zinc-400">
                <UserCog size={13} />
                Assigned Teacher
              </p>
              <p className="mt-1 font-medium text-zinc-800">
                {batch.data?.instructor ||
                  batch.data?.instructorName ||
                  "Not assigned"}
              </p>
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-zinc-400">
                <CalendarDays size={13} />
                Start Date
              </p>
              <p className="mt-1 font-medium text-zinc-800">
                {batch.data?.startDate || "Not specified"}
              </p>
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-zinc-400">
                <CalendarDays size={13} />
                End Date
              </p>
              <p className="mt-1 font-medium text-zinc-800">
                {batch.data?.endDate || "Not specified"}
              </p>
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-zinc-400">
                <Clock size={13} />
                Schedule
              </p>
              <p className="mt-1 font-medium text-zinc-800">
                {batch.data?.schedule || "Not specified"}
              </p>
            </div>

            {(batch.data?.startTime || batch.data?.endTime) && (
              <div>
                <p className="text-zinc-400">Class Time</p>
                <p className="mt-1 font-medium text-zinc-800">
                  {batch.data?.startTime || "—"}
                  {" – "}
                  {batch.data?.endTime || "—"}
                </p>
              </div>
            )}
          </div>

          {batch.data?.description && (
            <div className="mt-5 border-t border-zinc-100 pt-4">
              <p className="text-[11px] text-zinc-400">Description</p>
              <p className="mt-1 whitespace-pre-wrap text-xs text-zinc-700">
                {batch.data.description}
              </p>
            </div>
          )}

          {batchStatus === "closed" && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              This batch is closed. New student enrollment is disabled.
            </div>
          )}

          {batchStatus === "completed" && (
            <div className="mt-4 rounded-lg border border-purple-200 bg-purple-50 p-3 text-xs text-purple-800">
              This batch is completed. New student enrollment is disabled.
            </div>
          )}
        </div>

        {/* STUDENT HISTORY */}

        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-100 p-5">
            <div>
              <h2 className="text-sm font-bold text-zinc-900">
                Batch Students & History
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Former students remain here after promotion, completion or
                withdrawal.
              </p>
            </div>

            <Users size={20} className="text-zinc-400" />
          </div>

          {enrollmentsLoading || studentsLoading ? (
            <div className="flex items-center justify-center gap-2 p-10 text-xs text-zinc-500">
              <Loader2 size={16} className="animate-spin" />
              Loading student history...
            </div>
          ) : enrollmentsError || studentsError ? (
            <div className="p-6 text-xs text-red-600">
              Failed to load enrollment or student records.
            </div>
          ) : enrolledStudents.length === 0 ? (
            <div className="p-10 text-center">
              <Users size={28} className="mx-auto mb-3 text-zinc-300" />
              <p className="text-sm font-semibold text-zinc-700">
                No students in this batch yet
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Enroll existing student profiles to get started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 text-zinc-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Student Name</th>
                    <th className="px-5 py-3 font-semibold">Student ID</th>
                    <th className="px-5 py-3 font-semibold">Guardian</th>
                    <th className="px-5 py-3 font-semibold">Guardian Phone</th>
                    <th className="px-5 py-3 font-semibold">Admission Date</th>
                    <th className="px-5 py-3 font-semibold">
                      Enrollment Status
                    </th>
                    <th className="px-5 py-3 font-semibold">Overall Status</th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-zinc-100">
                  {enrolledStudents.map((enrollment) => {
                    const student = enrollment.student;
                    const data = student.data || {};
                    const status = getStatus(enrollment);
                    const studentProfileId = getId(student);

                    return (
                      <tr key={getId(enrollment)} className="hover:bg-zinc-50">
                        <td className="px-5 py-4 font-semibold text-zinc-900">
                          {getStudentName(student, enrollment)}
                        </td>

                        <td className="px-5 py-4 font-mono text-[11px] text-zinc-500">
                          {getStudentCode(student)}
                        </td>

                        <td className="px-5 py-4">
                          {data.guardianName || "—"}
                        </td>

                        <td className="px-5 py-4">
                          {data.guardianPhone || "—"}
                        </td>

                        <td className="px-5 py-4">
                          {enrollment.data?.admissionDate || "—"}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ${getStatusStyle(status)}`}
                          >
                            {status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-[11px] font-medium text-zinc-600">
                            {getStudentOverallStatus(studentProfileId)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() =>
                                router.push(
                                  `/dashboard/1.academymanagement/studentprofiles/${studentProfileId}`,
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-2 text-[11px] font-semibold text-blue-700 hover:bg-blue-50"
                            >
                              <UserRound size={13} />
                              View Profile
                            </button>

                            <button
                              onClick={() => openManageModal(enrollment)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-[11px] font-semibold text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50"
                            >
                              <UserCog size={13} />
                              Manage
                            </button>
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
      </div>

      {/* ========================================================
          EDIT BATCH MODAL
      ======================================================== */}

      {showEditBatchModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-sm"
          onClick={() => !isProcessing && setShowEditBatchModal(false)}
        >
          <form
            onSubmit={handleSaveBatch}
            role="dialog"
            aria-modal="true"
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 p-5">
              <div>
                <h2 className="text-base font-bold text-zinc-950">
                  Edit Batch
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Update batch information, class, teacher and schedule.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowEditBatchModal(false)}
                disabled={isProcessing}
                aria-label="Close"
              >
                <X size={19} className="text-zinc-400" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto p-5">
              {pageActionError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  {pageActionError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                    Class
                  </label>
                  <select
                    value={batchForm.classId}
                    onChange={(event) => {
                      const selected = classRecords.find(
                        (record) => getId(record) === event.target.value,
                      );

                      handleBatchFormChange("classId", event.target.value);
                      handleBatchFormChange(
                        "className",
                        selected ? getClassNameFromRecord(selected) : "",
                      );
                    }}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                  >
                    <option value="">Select class</option>
                    {classRecords.map((record) => (
                      <option key={getId(record)} value={getId(record)}>
                        {getClassNameFromRecord(record)}
                      </option>
                    ))}
                  </select>
                  {classesLoading && (
                    <p className="mt-1 text-[10px] text-zinc-400">
                      Loading classes...
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                    Batch Name *
                  </label>
                  <input
                    required
                    value={batchForm.batchName}
                    onChange={(event) =>
                      handleBatchFormChange("batchName", event.target.value)
                    }
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                    Batch Code
                  </label>
                  <input
                    value={batchForm.batchCode}
                    onChange={(event) =>
                      handleBatchFormChange("batchCode", event.target.value)
                    }
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                    Assigned Teacher
                  </label>
                  <select
                    value={batchForm.instructorId}
                    onChange={(event) => {
                      const teacher = staffRecords.find(
                        (record) => getId(record) === event.target.value,
                      );

                      handleBatchFormChange("instructorId", event.target.value);

                      handleBatchFormChange(
                        "instructor",
                        teacher ? getTeacherName(teacher) : "",
                      );
                    }}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                  >
                    <option value="">Not assigned</option>

                    {batchForm.instructorId &&
                      !staffRecords.some(
                        (record) => getId(record) === batchForm.instructorId,
                      ) && (
                        <option value={batchForm.instructorId}>
                          {batchForm.instructor || "Current assigned teacher"}
                        </option>
                      )}

                    {staffRecords.map((record) => (
                      <option key={getId(record)} value={getId(record)}>
                        {getTeacherName(record)}
                      </option>
                    ))}
                  </select>

                  {staffLoading && (
                    <p className="mt-1 text-[10px] text-zinc-400">
                      Loading staff...
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                    Batch Status
                  </label>
                  <select
                    value={batchForm.status}
                    onChange={(event) =>
                      handleBatchFormChange("status", event.target.value)
                    }
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                  >
                    {BATCH_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={batchForm.startDate}
                    onChange={(event) =>
                      handleBatchFormChange("startDate", event.target.value)
                    }
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={batchForm.endDate}
                    onChange={(event) =>
                      handleBatchFormChange("endDate", event.target.value)
                    }
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={batchForm.startTime}
                    onChange={(event) =>
                      handleBatchFormChange("startTime", event.target.value)
                    }
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={batchForm.endTime}
                    onChange={(event) =>
                      handleBatchFormChange("endTime", event.target.value)
                    }
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                    Schedule / Class Days
                  </label>
                  <input
                    value={batchForm.schedule}
                    onChange={(event) =>
                      handleBatchFormChange("schedule", event.target.value)
                    }
                    placeholder="e.g. Saturday, Monday, Wednesday"
                    className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={batchForm.description}
                    onChange={(event) =>
                      handleBatchFormChange("description", event.target.value)
                    }
                    className="w-full resize-none rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-zinc-100 px-5 py-4">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => setShowEditBatchModal(false)}
                className="rounded-lg border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-700"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isProcessing}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                {isProcessing ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Save size={14} />
                )}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================
          ENROLL EXISTING STUDENTS MODAL
      ======================================================== */}

      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-sm"
          onClick={closeAddModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 p-5">
              <div>
                <h2 className="text-base font-bold text-zinc-950">
                  Enroll Existing Students
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Students with an existing active enrollment must be managed
                  from their current batch.
                </p>
              </div>

              <button
                onClick={closeAddModal}
                disabled={isProcessing}
                aria-label="Close"
              >
                <X size={19} className="text-zinc-400" />
              </button>
            </div>

            <div className="overflow-y-auto p-5">
              {enrollmentError && (
                <div className="mb-4 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                  <AlertCircle size={15} className="mt-0.5 shrink-0" />
                  {enrollmentError}
                </div>
              )}

              <div className="relative mb-4">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                />
                <input
                  value={studentSearch}
                  onChange={(event) => setStudentSearch(event.target.value)}
                  placeholder="Search student name, ID or guardian..."
                  className="w-full rounded-lg border border-zinc-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-zinc-900"
                />
              </div>

              {availableStudents.length === 0 ? (
                <div className="py-10 text-center text-xs text-zinc-500">
                  No available students found.
                </div>
              ) : (
                <div className="space-y-2">
                  {availableStudents.map((student) => {
                    const data = student.data || {};
                    const isAdding = getId(selectedStudent) === getId(student);

                    return (
                      <div
                        key={getId(student)}
                        className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-zinc-900">
                            {getStudentName(student)}
                          </p>
                          <p className="mt-1 text-[11px] text-zinc-500">
                            Guardian: {data.guardianName || "—"}
                          </p>
                          <p className="mt-1 break-all font-mono text-[10px] text-zinc-400">
                            Student ID: {getStudentCode(student)}
                          </p>
                        </div>

                        <button
                          disabled={isProcessing}
                          onClick={() => handleEnrollStudent(student)}
                          className="shrink-0 rounded-lg bg-zinc-950 px-3 py-2 text-[11px] font-semibold text-white disabled:opacity-50"
                        >
                          {isAdding ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            "Enroll"
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          STUDENT MANAGEMENT MODAL
      ======================================================== */}

      <ManageStudentModal
        manageEnrollment={manageEnrollment}
        setPageActionError={setPageActionError}
        studentById={studentById}
        getStudentName={getStudentName}
        closeManageModal={closeManageModal}
        isProcessing={isProcessing}
        pageActionError={pageActionError}
        managementAction={managementAction}
        setManagementAction={setManagementAction}
        destinationClassId={destinationClassId}
        setDestinationClassId={setDestinationClassId}
        destinationBatchId={destinationBatchId}
        setDestinationBatchId={setDestinationBatchId}
        destinationBatches={destinationBatches}
        actionDate={actionDate}
        setActionDate={setActionDate}
        actionReason={actionReason}
        setActionReason={setActionReason}
        classRecords={classRecords}
        getId={getId}
        getClassName={getClassName}
        getClassNameFromRecord={getClassNameFromRecord}
        getBatchName={getBatchName}
        getStatus={getStatus}
        getStatusStyle={getStatusStyle}
        isCurrentEnrollment={isCurrentEnrollment}
        selectedStudentHistory={selectedStudentHistory}
        handlePromoteOrTransfer={handlePromoteOrTransfer}
        handleCloseEnrollment={handleCloseEnrollment}
        getLocalDate={getLocalDate}
      />
    </main>
  );
};

export default ManageBatch;
