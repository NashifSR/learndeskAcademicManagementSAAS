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
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/50 p-4 backdrop-blur-sm"
      onClick={closeManageModal}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-card shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-brand-border p-5">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs text-brand-muted">
              <UserCog size={14} />
              Student Management
            </div>

            <h2 className="text-lg font-bold text-brand-dark">
              {getStudentName(
                studentById.get(String(manageEnrollment.data?.studentId)),
                manageEnrollment,
              )}
            </h2>

            <p className="mt-1 text-xs text-brand-muted">
              Manage enrollment, movement and student history.
            </p>
          </div>

          <button
            onClick={closeManageModal}
            disabled={isProcessing}
            aria-label="Close"
            className="rounded-lg p-2 hover:bg-brand-bg"
          >
            <X size={19} className="text-brand-muted" />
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
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-brand-muted">
              Selected Enrollment
            </h3>

            <div className="grid gap-3 rounded-xl border border-brand-border bg-brand-bg p-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] text-brand-muted">Class</p>
                <p className="mt-1 text-xs font-semibold text-foreground">
                  {manageEnrollment.data?.className ||
                    getClassName(manageEnrollment.data?.classId)}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-brand-muted">Batch</p>
                <p className="mt-1 text-xs font-semibold text-foreground">
                  {manageEnrollment.data?.batchName || "Unknown batch"}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-brand-muted">Admission Date</p>
                <p className="mt-1 text-xs font-semibold text-foreground">
                  {manageEnrollment.data?.admissionDate || "—"}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-brand-muted">Enrollment Status</p>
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
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-brand-muted">
                Enrollment Actions
              </h3>

              {!managementAction ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  <button
                    onClick={() => {
                      setManagementAction("move");
                      setPageActionError("");
                    }}
                    className="flex flex-col items-start gap-2 rounded-xl border border-brand-border p-4 text-left hover:border-brand-muted/50 hover:bg-brand-bg"
                  >
                    <ArrowRightLeft size={19} className="text-brand-primary" />
                    <span className="text-xs font-bold text-brand-dark">
                      Promote / Transfer
                    </span>
                    <span className="text-[11px] text-brand-muted">
                      Move to another class or batch.
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      setManagementAction("complete");
                      setActionDate(getLocalDate());
                      setPageActionError("");
                    }}
                    className="flex flex-col items-start gap-2 rounded-xl border border-brand-border p-4 text-left hover:border-brand-muted/50 hover:bg-brand-bg"
                  >
                    <GraduationCap size={19} className="text-purple-600" />
                    <span className="text-xs font-bold text-brand-dark">
                      Complete
                    </span>
                    <span className="text-[11px] text-brand-muted">
                      Mark the course as completed.
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      setManagementAction("withdraw");
                      setActionDate(getLocalDate());
                      setPageActionError("");
                    }}
                    className="flex flex-col items-start gap-2 rounded-xl border border-brand-border p-4 text-left hover:border-brand-muted/50 hover:bg-brand-bg"
                  >
                    <Ban size={19} className="text-red-600" />
                    <span className="text-xs font-bold text-brand-dark">
                      Withdraw
                    </span>
                    <span className="text-[11px] text-brand-muted">
                      End this student's enrollment.
                    </span>
                  </button>
                </div>
              ) : managementAction === "move" ? (
                <div className="space-y-4 rounded-xl border border-brand-border p-4">
                  <div>
                    <h4 className="text-sm font-bold text-brand-dark">
                      Promote / Transfer Student
                    </h4>
                    <p className="mt-1 text-xs text-brand-muted">
                      Select where this student will continue studying.
                    </p>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-foreground">
                      Destination Class
                    </label>

                    <select
                      value={destinationClassId}
                      onChange={(event) => {
                        setDestinationClassId(event.target.value);
                        setDestinationBatchId("");
                      }}
                      className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2.5 text-xs outline-none focus:border-brand-dark"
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
                    <label className="mb-1.5 block text-xs font-medium text-foreground">
                      Destination Batch
                    </label>

                    <select
                      value={destinationBatchId}
                      onChange={(event) =>
                        setDestinationBatchId(event.target.value)
                      }
                      disabled={!destinationClassId}
                      className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2.5 text-xs outline-none focus:border-brand-dark disabled:bg-brand-bg"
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
                    <label className="mb-1.5 block text-xs font-medium text-foreground">
                      Effective Date
                    </label>

                    <input
                      type="date"
                      value={actionDate}
                      onChange={(event) => setActionDate(event.target.value)}
                      className="w-full rounded-lg border border-brand-border px-3 py-2.5 text-xs outline-none focus:border-brand-dark"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-foreground">
                      Notes (Optional)
                    </label>

                    <textarea
                      value={actionReason}
                      onChange={(event) => setActionReason(event.target.value)}
                      rows={2}
                      placeholder="Add a reason or note..."
                      className="w-full resize-none rounded-lg border border-brand-border px-3 py-2.5 text-xs outline-none focus:border-brand-dark"
                    />
                  </div>

                  {destinationClassId && (
                    <div className="rounded-lg bg-brand-primary/10 p-3 text-xs text-brand-primary">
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
                      className="rounded-lg border border-brand-border px-4 py-2.5 text-xs font-semibold text-foreground"
                    >
                      Back
                    </button>

                    <button
                      type="button"
                      disabled={
                        isProcessing || !destinationBatchId || !actionDate
                      }
                      onClick={handlePromoteOrTransfer}
                      className="inline-flex items-center gap-2 rounded-lg bg-brand-dark px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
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
                <div className="space-y-4 rounded-xl border border-brand-border p-4">
                  <div>
                    <h4 className="text-sm font-bold text-brand-dark">
                      {managementAction === "complete"
                        ? "Complete Enrollment"
                        : "Withdraw Student"}
                    </h4>

                    <p className="mt-1 text-xs text-brand-muted">
                      {managementAction === "complete"
                        ? "This will mark the student's current enrollment as completed."
                        : "This will end this student's current enrollment."}
                    </p>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-foreground">
                      Effective Date
                    </label>

                    <input
                      type="date"
                      value={actionDate}
                      onChange={(event) => setActionDate(event.target.value)}
                      className="w-full rounded-lg border border-brand-border px-3 py-2.5 text-xs outline-none focus:border-brand-dark"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-foreground">
                      Reason / Notes (Optional)
                    </label>

                    <textarea
                      value={actionReason}
                      onChange={(event) => setActionReason(event.target.value)}
                      rows={2}
                      placeholder="Add a note..."
                      className="w-full resize-none rounded-lg border border-brand-border px-3 py-2.5 text-xs outline-none focus:border-brand-dark"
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
                      className="rounded-lg border border-brand-border px-4 py-2.5 text-xs font-semibold text-foreground"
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
            <div className="rounded-lg border border-brand-border bg-brand-bg p-3 text-xs text-brand-muted">
              This is a historical enrollment. It is preserved for records and
              can no longer be moved or changed through these actions.
            </div>
          )}

          {/* ENROLLMENT HISTORY */}

          <section>
            <div className="mb-3 flex items-center gap-2">
              <History size={15} className="text-brand-muted" />
              <h3 className="text-xs font-bold uppercase tracking-wide text-brand-muted">
                Complete Enrollment History
              </h3>
            </div>

            {selectedStudentHistory.length === 0 ? (
              <p className="text-xs text-brand-muted">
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
                          ? "border-brand-muted/50 bg-brand-bg"
                          : "border-brand-border bg-brand-card"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-brand-dark">
                            {data.className || "Unknown class"}
                            {" — "}
                            {data.batchName || "Unknown batch"}
                          </p>

                          <p className="mt-1 text-[11px] text-brand-muted">
                            Admission: {data.admissionDate || "—"}
                            {data.exitDate ? ` · Exit: ${data.exitDate}` : ""}
                          </p>

                          {data.exitReason && (
                            <p className="mt-1 text-[11px] text-brand-muted">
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
                        <p className="mt-2 text-[11px] text-brand-primary">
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

        <div className="flex items-center justify-between border-t border-brand-border px-5 py-4">
          <p className="text-[11px] text-brand-muted">
            Enrollment records are retained for history.
          </p>

          <button
            onClick={closeManageModal}
            disabled={isProcessing}
            className="rounded-lg border border-brand-border px-4 py-2 text-xs font-semibold text-foreground hover:bg-brand-bg"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManageStudentModal;
