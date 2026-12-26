"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, CheckCircle2, X, AlertCircle } from "lucide-react";

import useAssets from "@/API/useAssets";

import BatchOverview from "./components/BatchOverview";
import BatchStudents from "./components/BatchStudents";
import BatchResults from "./components/BatchResults";
import BatchAttendance from "./components/BatchAttendance";
import BatchEditModal from "./components/BatchEditModal";
import EnrollStudentsModal from "./components/EnrollStudentsModal";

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
      return "bg-brand-primary/10 text-brand-primary";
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
      return "bg-brand-bg text-brand-muted";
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

  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------

  const [activeTab, setActiveTab] = useState("students");

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditBatchModal, setShowEditBatchModal] = useState(false);

  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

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

  // ----------------------------------------------------------
  // FETCH DATA
  // ----------------------------------------------------------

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

  // ----------------------------------------------------------
  // CURRENT BATCH
  // ----------------------------------------------------------

  const batch = useMemo(
    () => batchRecords.find((item) => getId(item) === String(batchId)) || null,
    [batchRecords, batchId],
  );

  const batchStatus = String(batch?.data?.status || "open")
    .toLowerCase()
    .trim();

  // ----------------------------------------------------------
  // BATCH ENROLLMENT HISTORY
  // ----------------------------------------------------------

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

  const enrolledStudents = useMemo(
    () =>
      batchEnrollments
        .map((enrollment) => ({
          student: studentById.get(String(enrollment.data?.studentId)),
          enrollment,
        }))
        .filter(({ student }) => student),
    [batchEnrollments, studentById],
  );

  // ----------------------------------------------------------
  // AVAILABLE STUDENTS
  // ----------------------------------------------------------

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

  // ----------------------------------------------------------
  // CLASS HELPERS
  // ----------------------------------------------------------

  const getClassName = (classId) => {
    const record = classRecords.find((item) => getId(item) === String(classId));

    return record ? getClassNameFromRecord(record) : "Unknown class";
  };

  // ----------------------------------------------------------
  // OVERALL STUDENT STATUS
  // ----------------------------------------------------------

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
  // BATCH UPDATE HANDLER
  // ============================================================

  const handleUpdateBatchData = async (updatedData) => {
    if (!batch || !updatedData) {
      throw new Error("Batch data is unavailable.");
    }

    await updateBatch(getId(batch), {
      type: "batches",
      businessType: batch.businessType || "madrasa",
      data: {
        ...batch.data,
        ...updatedData,
      },
    });

    await refreshBatches();
  };

  // ============================================================
  // BATCH ACTIONS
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
      setEnrollmentError("");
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

  const handleCloseEnrollment = async (
    status,
    enrollment,
    effectiveDate,
    reason,
  ) => {
    if (!enrollment || isProcessing) return;
    if (!["completed", "withdrawn"].includes(status)) return;

    try {
      setIsProcessing(true);
      setPageActionError("");
      setActionSuccess("");

      const today = effectiveDate || getLocalDate();

      await updateEnrollment(getId(enrollment), {
        type: "admissions",
        businessType: "madrasa",
        data: {
          ...enrollment.data,
          status,
          exitDate: today,
          exitReason: reason || status,
        },
      });

      await refreshEnrollments();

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

  const handlePromoteOrTransfer = async (
    enrollment,
    destinationBatchId,
    effectiveDate,
    reason,
  ) => {
    if (!enrollment || !destinationBatchId || isProcessing) return;

    if (!effectiveDate) {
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

    const oldData = enrollment.data || {};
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
      (record) =>
        String(record.data?.studentId) === studentId &&
        String(record.data?.batchId) === getId(destinationBatch) &&
        isCurrentEnrollment(record),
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
          admissionDate: effectiveDate,
          status: "active",
          notes: isPromotion
            ? "Promoted from previous class."
            : "Transferred from previous batch.",
          previousEnrollmentId: getId(enrollment),
          previousBatchId: String(oldData.batchId || ""),
          previousClassId: currentClassId,
        },
      });

      try {
        await updateEnrollment(getId(enrollment), {
          type: "admissions",
          businessType: "madrasa",
          data: {
            ...oldData,
            status: newStatus,
            exitDate: effectiveDate,
            exitReason: reason || newStatus,
            nextEnrollmentId: getCreatedAssetId(newEnrollment),
            nextBatchId: getId(destinationBatch),
            nextBatchName: getBatchName(destinationData),
            nextClassId,
            nextClassName: destinationData.className || "",
          },
        });

        await refreshEnrollments();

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
    const isAnyModalOpen = showAddModal || showEditBatchModal;

    if (!isAnyModalOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isProcessing) {
        if (showEditBatchModal) {
          setShowEditBatchModal(false);
        } else {
          closeAddModal();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showAddModal, showEditBatchModal, isProcessing, closeAddModal]);

  // ============================================================
  // LOADING / ERROR
  // ============================================================

  if (batchLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-bg">
        <Loader2 className="h-6 w-6 animate-spin text-brand-muted" />
      </div>
    );
  }

  if (batchError || !batch) {
    return (
      <div className="min-h-screen bg-brand-bg p-6">
        <button
          onClick={() => router.back()}
          className="mb-5 flex items-center gap-2 text-sm text-brand-muted"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="rounded-xl border border-red-200 bg-brand-card p-6 text-sm text-red-600">
          {batchError?.message || "Batch not found."}
        </div>
      </div>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <main className="min-h-screen bg-brand-bg p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* BATCH OVERVIEW */}

        <BatchOverview
          batch={batch}
          batchStatus={batchStatus}
          enrollmentStats={enrollmentStats}
          isProcessing={isProcessing}
          onBack={() => router.back()}
          onEdit={openEditBatchModal}
          onEnroll={() => {
            setEnrollmentError("");
            setShowAddModal(true);
          }}
          onStatusChange={handleQuickStatusChange}
          getBatchName={getBatchName}
          getStatusStyle={getStatusStyle}
        />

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

        {pageActionError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle size={15} />
            <span>{pageActionError}</span>
            <button onClick={() => setPageActionError("")} className="ml-auto">
              <X size={14} />
            </button>
          </div>
        )}

        {/* BATCH CONTENT */}

        <div className="space-y-5">
          {/* TABS */}

          <div className="flex items-center gap-6 border-b border-brand-border">
            <button
              type="button"
              onClick={() => setActiveTab("students")}
              className={`border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
                activeTab === "students"
                  ? "border-brand-dark text-brand-dark"
                  : "border-transparent text-brand-muted hover:text-foreground"
              }`}
            >
              Students
              <span className="ml-2 rounded-full bg-brand-bg px-2 py-0.5 text-xs">
                {enrollmentStats.active}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("attendance")}
              className={`border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
                activeTab === "attendance"
                  ? "border-brand-dark text-brand-dark"
                  : "border-transparent text-brand-muted hover:text-foreground"
              }`}
            >
              Attendance
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("results")}
              className={`border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
                activeTab === "results"
                  ? "border-brand-dark text-brand-dark"
                  : "border-transparent text-brand-muted hover:text-foreground"
              }`}
            >
              Results
            </button>
          </div>

          {/* STUDENTS */}

          {activeTab === "students" && (
            <BatchStudents
              enrollmentsLoading={enrollmentsLoading}
              studentsLoading={studentsLoading}
              enrollmentsError={enrollmentsError}
              studentsError={studentsError}
              enrolledStudents={enrolledStudents}
              getStudentName={getStudentName}
              getStudentCode={getStudentCode}
              getStatus={getStatus}
              getStatusStyle={getStatusStyle}
              getStudentOverallStatus={getStudentOverallStatus}
              getId={getId}
              onViewProfile={(studentProfileId) =>
                router.push(
                  `/dashboard/1.academymanagement/studentprofiles/${studentProfileId}`,
                )
              }
              studentById={studentById}
              allEnrollments={allEnrollments}
              batchRecords={batchRecords}
              classRecords={classRecords}
              isProcessing={isProcessing}
              pageActionError={pageActionError}
              setPageActionError={setPageActionError}
              getClassName={getClassName}
              getClassNameFromRecord={getClassNameFromRecord}
              getBatchName={getBatchName}
              getLocalDate={getLocalDate}
              isCurrentEnrollment={isCurrentEnrollment}
              handlePromoteOrTransfer={handlePromoteOrTransfer}
              handleCloseEnrollment={handleCloseEnrollment}
            />
          )}

          {/* ATTENDANCE */}

          {activeTab === "attendance" && (
            <BatchAttendance
              batch={batch}
              onUpdateBatch={handleUpdateBatchData}
              enrollments={batchEnrollments}
              students={students}
              isLoading={enrollmentsLoading || studentsLoading}
            />
          )}

          {/* RESULTS */}

          {activeTab === "results" && (
            <BatchResults batch={batch} onUpdateBatch={handleUpdateBatchData} />
          )}
        </div>
      </div>

      {/* EDIT BATCH MODAL */}

      {showEditBatchModal && (
        <BatchEditModal
          batchForm={batchForm}
          onChange={handleBatchFormChange}
          onClose={() => setShowEditBatchModal(false)}
          onSubmit={handleSaveBatch}
          isProcessing={isProcessing}
          pageActionError={pageActionError}
          classRecords={classRecords}
          classesLoading={classesLoading}
          staffRecords={staffRecords}
          staffLoading={staffLoading}
          getId={getId}
          getClassNameFromRecord={getClassNameFromRecord}
          getTeacherName={getTeacherName}
        />
      )}

      {/* ENROLL STUDENTS MODAL */}

      {showAddModal && (
        <EnrollStudentsModal
          enrollmentError={enrollmentError}
          studentSearch={studentSearch}
          setStudentSearch={setStudentSearch}
          availableStudents={availableStudents}
          selectedStudent={selectedStudent}
          isProcessing={isProcessing}
          onClose={closeAddModal}
          onEnroll={handleEnrollStudent}
          getId={getId}
          getStudentName={getStudentName}
          getStudentCode={getStudentCode}
        />
      )}
    </main>
  );
};

export default ManageBatch;