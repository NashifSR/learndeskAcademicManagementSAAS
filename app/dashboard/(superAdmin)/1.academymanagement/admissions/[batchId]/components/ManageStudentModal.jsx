"use client";

import React from "react";
import {
  X,
  UserCog,
  AlertCircle,
  ArrowRightLeft,
  GraduationCap,
  Ban,
  Loader2,
  CheckCircle2,
  History,
} from "lucide-react";

const ManageStudentModal = ({
  manageEnrollment,
  studentById,
  getStudentName,
  closeManageModal,
  isProcessing,
  setPageActionError,
  pageActionError,

  managementAction,
  setManagementAction,

  destinationClassId,
  setDestinationClassId,
  destinationBatchId,
  setDestinationBatchId,
  destinationBatches,

  actionDate,
  setActionDate,
  actionReason,
  setActionReason,

  classRecords,
  getId,
  getClassName,
  getClassNameFromRecord,
  getBatchName,

  getStatus,
  getStatusStyle,
  isCurrentEnrollment,

  selectedStudentHistory,

  handlePromoteOrTransfer,
  handleCloseEnrollment,
}) => {
  if (!manageEnrollment) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-sm"
      onClick={closeManageModal}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-100 p-5">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs text-zinc-500">
              <UserCog size={14} />
              Student Management
            </div>

            <h2 className="text-lg font-bold text-zinc-950">
              {getStudentName(
                studentById.get(String(manageEnrollment.data?.studentId)),
                manageEnrollment,
              )}
            </h2>

            <p className="mt-1 text-xs text-zinc-500">
              Manage enrollment, movement and student history.
            </p>
          </div>

          <button
            onClick={closeManageModal}
            disabled={isProcessing}
            aria-label="Close"
            className="rounded-lg p-2 hover:bg-zinc-100"
          >
            <X size={19} className="text-zinc-500" />
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto p-5">
          {pageActionError && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              {pageActionError}
            </div>
          )}

          {/* SELECTED ENROLLMENT */}

          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-zinc-500">
              Selected Enrollment
            </h3>

            <div className="grid gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] text-zinc-400">Class</p>
                <p className="mt-1 text-xs font-semibold text-zinc-800">
                  {manageEnrollment.data?.className ||
                    getClassName(manageEnrollment.data?.classId)}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-zinc-400">Batch</p>
                <p className="mt-1 text-xs font-semibold text-zinc-800">
                  {manageEnrollment.data?.batchName || "Unknown batch"}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-zinc-400">Admission Date</p>
                <p className="mt-1 text-xs font-semibold text-zinc-800">
                  {manageEnrollment.data?.admissionDate || "—"}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-zinc-400">Enrollment Status</p>
                <span
                  className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ${getStatusStyle(getStatus(manageEnrollment))}`}
                >
                  {getStatus(manageEnrollment)}
                </span>
              </div>
            </div>
          </section>

          {/* ENROLLMENT ACTIONS */}

          {isCurrentEnrollment(manageEnrollment) && (
            <section>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-zinc-500">
                Enrollment Actions
              </h3>

              {!managementAction ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  <button
                    onClick={() => {
                      setManagementAction("move");
                      setPageActionError("");
                    }}
                    className="flex flex-col items-start gap-2 rounded-xl border border-zinc-200 p-4 text-left hover:border-zinc-400 hover:bg-zinc-50"
                  >
                    <ArrowRightLeft size={19} className="text-blue-600" />
                    <span className="text-xs font-bold text-zinc-900">
                      Promote / Transfer
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      Move to another class or batch.
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      setManagementAction("complete");
                      setActionDate(getLocalDate());
                      setPageActionError("");
                    }}
                    className="flex flex-col items-start gap-2 rounded-xl border border-zinc-200 p-4 text-left hover:border-zinc-400 hover:bg-zinc-50"
                  >
                    <GraduationCap size={19} className="text-purple-600" />
                    <span className="text-xs font-bold text-zinc-900">
                      Complete
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      Mark the course as completed.
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      setManagementAction("withdraw");
                      setActionDate(getLocalDate());
                      setPageActionError("");
                    }}
                    className="flex flex-col items-start gap-2 rounded-xl border border-zinc-200 p-4 text-left hover:border-zinc-400 hover:bg-zinc-50"
                  >
                    <Ban size={19} className="text-red-600" />
                    <span className="text-xs font-bold text-zinc-900">
                      Withdraw
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      End this student's enrollment.
                    </span>
                  </button>
                </div>
              ) : managementAction === "move" ? (
                <div className="space-y-4 rounded-xl border border-zinc-200 p-4">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900">
                      Promote / Transfer Student
                    </h4>
                    <p className="mt-1 text-xs text-zinc-500">
                      Select where this student will continue studying.
                    </p>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                      Destination Class
                    </label>

                    <select
                      value={destinationClassId}
                      onChange={(event) => {
                        setDestinationClassId(event.target.value);
                        setDestinationBatchId("");
                      }}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                    >
                      <option value="">Select a class</option>

                      {classRecords.map((record) => (
                        <option key={getId(record)} value={getId(record)}>
                          {getClassNameFromRecord(record)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                      Destination Batch
                    </label>

                    <select
                      value={destinationBatchId}
                      onChange={(event) =>
                        setDestinationBatchId(event.target.value)
                      }
                      disabled={!destinationClassId}
                      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-zinc-900 disabled:bg-zinc-100"
                    >
                      <option value="">
                        {destinationClassId
                          ? "Select a batch"
                          : "Select a class first"}
                      </option>

                      {destinationBatches.map((record) => {
                        const data = record.data || {};

                        return (
                          <option key={getId(record)} value={getId(record)}>
                            {getBatchName(data)}
                            {data.batchCode ? ` (${data.batchCode})` : ""}
                          </option>
                        );
                      })}
                    </select>

                    {destinationClassId && destinationBatches.length === 0 && (
                      <p className="mt-1 text-[11px] text-amber-700">
                        No available batches found for this class.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                      Effective Date
                    </label>

                    <input
                      type="date"
                      value={actionDate}
                      onChange={(event) => setActionDate(event.target.value)}
                      className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                      Notes (Optional)
                    </label>

                    <textarea
                      value={actionReason}
                      onChange={(event) => setActionReason(event.target.value)}
                      rows={2}
                      placeholder="Add a reason or note..."
                      className="w-full resize-none rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                    />
                  </div>

                  {destinationClassId && (
                    <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-800">
                      {String(destinationClassId) !==
                      String(manageEnrollment.data?.classId || "")
                        ? "This will be recorded as a promotion."
                        : "This will be recorded as a transfer to another batch in the same class."}
                    </div>
                  )}

                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => {
                        setManagementAction(null);
                        setPageActionError("");
                      }}
                      className="rounded-lg border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-700"
                    >
                      Back
                    </button>

                    <button
                      type="button"
                      disabled={
                        isProcessing || !destinationBatchId || !actionDate
                      }
                      onClick={handlePromoteOrTransfer}
                      className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
                    >
                      {isProcessing ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={14} />
                      )}
                      Confirm Move
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 rounded-xl border border-zinc-200 p-4">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900">
                      {managementAction === "complete"
                        ? "Complete Enrollment"
                        : "Withdraw Student"}
                    </h4>

                    <p className="mt-1 text-xs text-zinc-500">
                      {managementAction === "complete"
                        ? "This will mark the student's current enrollment as completed."
                        : "This will end this student's current enrollment."}
                    </p>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                      Effective Date
                    </label>

                    <input
                      type="date"
                      value={actionDate}
                      onChange={(event) => setActionDate(event.target.value)}
                      className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                      Reason / Notes (Optional)
                    </label>

                    <textarea
                      value={actionReason}
                      onChange={(event) => setActionReason(event.target.value)}
                      rows={2}
                      placeholder="Add a note..."
                      className="w-full resize-none rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => {
                        setManagementAction(null);
                        setPageActionError("");
                      }}
                      className="rounded-lg border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-700"
                    >
                      Back
                    </button>

                    <button
                      type="button"
                      disabled={isProcessing || !actionDate}
                      onClick={() =>
                        handleCloseEnrollment(
                          managementAction === "complete"
                            ? "completed"
                            : "withdrawn",
                        )
                      }
                      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50 ${
                        managementAction === "complete"
                          ? "bg-purple-700 hover:bg-purple-800"
                          : "bg-red-700 hover:bg-red-800"
                      }`}
                    >
                      {isProcessing && (
                        <Loader2 size={14} className="animate-spin" />
                      )}
                      Confirm
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {!isCurrentEnrollment(manageEnrollment) && (
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-600">
              This is a historical enrollment. It is preserved for records and
              can no longer be moved or changed through these actions.
            </div>
          )}

          {/* ENROLLMENT HISTORY */}

          <section>
            <div className="mb-3 flex items-center gap-2">
              <History size={15} className="text-zinc-500" />
              <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-500">
                Complete Enrollment History
              </h3>
            </div>

            {selectedStudentHistory.length === 0 ? (
              <p className="text-xs text-zinc-500">
                No enrollment history found.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedStudentHistory.map((record) => {
                  const data = record.data || {};
                  const isSelected = getId(record) === getId(manageEnrollment);

                  return (
                    <div
                      key={getId(record)}
                      className={`rounded-lg border p-3 ${
                        isSelected
                          ? "border-zinc-400 bg-zinc-50"
                          : "border-zinc-200 bg-white"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-zinc-900">
                            {data.className || "Unknown class"}
                            {" — "}
                            {data.batchName || "Unknown batch"}
                          </p>

                          <p className="mt-1 text-[11px] text-zinc-500">
                            Admission: {data.admissionDate || "—"}
                            {data.exitDate ? ` · Exit: ${data.exitDate}` : ""}
                          </p>

                          {data.exitReason && (
                            <p className="mt-1 text-[11px] text-zinc-500">
                              Reason: {data.exitReason}
                            </p>
                          )}
                        </div>

                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ${getStatusStyle(data.status)}`}
                        >
                          {data.status || "active"}
                        </span>
                      </div>

                      {data.nextBatchName && (
                        <p className="mt-2 text-[11px] text-blue-700">
                          Moved to: {data.nextClassName || "Class"} —{" "}
                          {data.nextBatchName}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <div className="flex items-center justify-between border-t border-zinc-100 px-5 py-4">
          <p className="text-[11px] text-zinc-400">
            Enrollment records are retained for history.
          </p>

          <button
            onClick={closeManageModal}
            disabled={isProcessing}
            className="rounded-lg border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManageStudentModal;
