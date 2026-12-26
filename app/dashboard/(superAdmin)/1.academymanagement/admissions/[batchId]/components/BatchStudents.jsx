"use client";

import React, { useMemo, useState } from "react";
import { Users, Loader2, UserRound, UserCog } from "lucide-react";

import ManageStudentModal from "./ManageStudentModal";

const UNAVAILABLE_BATCH_STATUSES = ["completed", "closed"];

const BatchStudents = ({
  enrollmentsLoading,
  studentsLoading,
  enrollmentsError,
  studentsError,
  enrolledStudents,
  getStudentName,
  getStudentCode,
  getStatus,
  getStatusStyle,
  getStudentOverallStatus,
  getId,
  onViewProfile,

  // Data required by the management modal
  studentById,
  allEnrollments = [],
  batchRecords = [],
  isProcessing,
  pageActionError,
  setPageActionError,
  classRecords,
  getClassName,
  getClassNameFromRecord,
  getBatchName,
  getLocalDate,
  isCurrentEnrollment,
  handlePromoteOrTransfer,
  handleCloseEnrollment,
}) => {
  // ============================================================
  // MODAL STATE
  // ============================================================

  const [manageEnrollment, setManageEnrollment] = useState(null);
  const [managementAction, setManagementAction] = useState(null);
  const [destinationClassId, setDestinationClassId] = useState("");
  const [destinationBatchId, setDestinationBatchId] = useState("");
  const [actionDate, setActionDate] = useState("");
  const [actionReason, setActionReason] = useState("");

  const resetModalState = () => {
    setManagementAction(null);
    setDestinationClassId("");
    setDestinationBatchId("");
    setActionDate("");
    setActionReason("");
    setPageActionError("");
  };

  const openManageModal = (enrollment) => {
    resetModalState();
    setManageEnrollment(enrollment);
  };

  const closeManageModal = () => {
    if (isProcessing) return;

    setManageEnrollment(null);
    resetModalState();
  };

  // ============================================================
  // DERIVED MODAL DATA
  // ============================================================

  const selectedStudentHistory = useMemo(() => {
    if (!manageEnrollment) return [];

    const studentId = String(manageEnrollment.data?.studentId || "");

    if (!studentId) return [];

    return allEnrollments.filter(
      (record) => String(record.data?.studentId || "") === studentId,
    );
  }, [manageEnrollment, allEnrollments]);

  const destinationBatches = useMemo(() => {
    if (!destinationClassId) return [];

    return batchRecords.filter((record) => {
      const data = record.data || {};
      const status = getStatus(record);

      return (
        String(data.classId || "") === String(destinationClassId) &&
        !UNAVAILABLE_BATCH_STATUSES.includes(String(status || "").toLowerCase())
      );
    });
  }, [destinationClassId, batchRecords, getStatus]);

  // ============================================================
  // ACTION HANDLERS
  // ============================================================

  const confirmPromoteOrTransfer = () => {
    if (!manageEnrollment || !destinationBatchId || !actionDate) {
      return;
    }

    handlePromoteOrTransfer(
      manageEnrollment,
      destinationBatchId,
      actionDate,
      actionReason,
    );
  };

  const confirmCloseEnrollment = (status) => {
    if (!manageEnrollment || !actionDate) return;

    handleCloseEnrollment(status, manageEnrollment, actionDate, actionReason);
  };

  return (
    <>
      <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
        <div className="flex items-center justify-between border-b border-zinc-200 p-5">
          <div>
            <h2 className="flex items-center gap-2 font-semibold text-zinc-900">
              <Users size={18} />
              Student History
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Students enrolled in this batch, including previous enrollments.
            </p>
          </div>

          <span className="text-sm text-zinc-500">
            {enrolledStudents.length} students
          </span>
        </div>

        {enrollmentsLoading || studentsLoading ? (
          <div className="flex items-center justify-center gap-2 p-10 text-zinc-500">
            <Loader2 size={18} className="animate-spin" />
            Loading students...
          </div>
        ) : enrollmentsError || studentsError ? (
          <div className="p-6 text-sm text-red-600">
            {enrollmentsError || studentsError}
          </div>
        ) : enrolledStudents.length === 0 ? (
          <div className="p-10 text-center">
            <Users size={32} className="mx-auto mb-3 text-zinc-300" />
            <p className="font-medium text-zinc-700">No students found</p>
            <p className="mt-1 text-sm text-zinc-500">
              No enrollment history is available for this batch.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-zinc-50 text-zinc-500">
                <tr>
                  <th className="px-5 py-3 text-left font-medium">Student</th>
                  <th className="px-5 py-3 text-left font-medium">
                    Student ID
                  </th>
                  <th className="px-5 py-3 text-left font-medium">
                    Enrollment Status
                  </th>
                  <th className="px-5 py-3 text-left font-medium">
                    Overall Status
                  </th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-100">
                {enrolledStudents.map(({ student, enrollment }) => {
                  const studentId = getId(student);
                  const enrollmentId = getId(enrollment);
                  const status = getStatus(enrollment);
                  const overallStatus = getStudentOverallStatus(studentId);

                  return (
                    <tr
                      key={enrollmentId || studentId}
                      className="hover:bg-zinc-50"
                    >
                      <td className="px-5 py-3">
                        <div className="font-medium text-zinc-900">
                          {getStudentName(student, enrollment)}
                        </div>
                      </td>

                      <td className="px-5 py-3 text-zinc-600">
                        {getStudentCode(student)}
                      </td>

                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${getStatusStyle(status)}`}
                        >
                          {status}
                        </span>
                      </td>

                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${getStatusStyle(overallStatus)}`}
                        >
                          {overallStatus}
                        </span>
                      </td>

                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onViewProfile(studentId)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-zinc-600 hover:bg-zinc-100"
                          >
                            <UserRound size={14} />
                            Profile
                          </button>

                          <button
                            type="button"
                            onClick={() => openManageModal(enrollment)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-white hover:bg-zinc-700"
                          >
                            <UserCog size={14} />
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
      </section>

      <ManageStudentModal
        manageEnrollment={manageEnrollment}
        studentById={studentById}
        getStudentName={getStudentName}
        closeManageModal={closeManageModal}
        isProcessing={isProcessing}
        setPageActionError={setPageActionError}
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
        getLocalDate={getLocalDate}
        handlePromoteOrTransfer={confirmPromoteOrTransfer}
        handleCloseEnrollment={confirmCloseEnrollment}
      />
    </>
  );
};

export default BatchStudents;
