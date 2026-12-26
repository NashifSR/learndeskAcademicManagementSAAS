
"use client";

import React from "react";
import { X, Loader2, Save } from "lucide-react";

const BatchEditModal = ({
  batchForm,
  onChange,
  onClose,
  onSubmit,
  isProcessing,
  pageActionError,
  classRecords,
  classesLoading,
  staffRecords,
  staffLoading,
  getId,
  getClassNameFromRecord,
  getTeacherName,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-sm"
      onClick={() => !isProcessing && onClose()}
    >
      <form
        onSubmit={onSubmit}
        role="dialog"
        aria-modal="true"
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* HEADER */}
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
            onClick={onClose}
            disabled={isProcessing}
            aria-label="Close"
          >
            <X size={19} className="text-zinc-400" />
          </button>
        </div>

        {/* FORM FIELDS */}
        <div className="space-y-4 overflow-y-auto p-5">
          {pageActionError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {pageActionError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {/* CLASS */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                Class
              </label>

              <select
                value={batchForm.classId}
                onChange={(event) => {
                  const selected = classRecords.find(
                    (record) => getId(record) === event.target.value
                  );

                  onChange("classId", event.target.value);
                  onChange(
                    "className",
                    selected ? getClassNameFromRecord(selected) : ""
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

            {/* BATCH NAME */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                Batch Name *
              </label>

              <input
                required
                value={batchForm.batchName}
                onChange={(event) =>
                  onChange("batchName", event.target.value)
                }
                className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
              />
            </div>

            {/* BATCH CODE */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                Batch Code
              </label>

              <input
                value={batchForm.batchCode}
                onChange={(event) =>
                  onChange("batchCode", event.target.value)
                }
                className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
              />
            </div>

            {/* ASSIGNED TEACHER */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                Assigned Teacher
              </label>

              <select
                value={batchForm.instructorId}
                onChange={(event) => {
                  const teacher = staffRecords.find(
                    (record) => getId(record) === event.target.value
                  );

                  onChange("instructorId", event.target.value);
                  onChange(
                    "instructor",
                    teacher ? getTeacherName(teacher) : ""
                  );
                }}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
              >
                <option value="">Not assigned</option>

                {batchForm.instructorId &&
                  !staffRecords.some(
                    (record) => getId(record) === batchForm.instructorId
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

            {/* BATCH STATUS */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                Batch Status
              </label>

              <select
                value={batchForm.status}
                onChange={(event) =>
                  onChange("status", event.target.value)
                }
                className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
              >
                {["open", "running", "completed", "closed"].map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* START DATE */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                Start Date
              </label>

              <input
                type="date"
                value={batchForm.startDate}
                onChange={(event) =>
                  onChange("startDate", event.target.value)
                }
                className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
              />
            </div>

            {/* END DATE */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                End Date
              </label>

              <input
                type="date"
                value={batchForm.endDate}
                onChange={(event) =>
                  onChange("endDate", event.target.value)
                }
                className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
              />
            </div>

            {/* START TIME */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                Start Time
              </label>

              <input
                type="time"
                value={batchForm.startTime}
                onChange={(event) =>
                  onChange("startTime", event.target.value)
                }
                className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
              />
            </div>

            {/* END TIME */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                End Time
              </label>

              <input
                type="time"
                value={batchForm.endTime}
                onChange={(event) =>
                  onChange("endTime", event.target.value)
                }
                className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
              />
            </div>

            {/* SCHEDULE */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                Schedule / Class Days
              </label>

              <input
                value={batchForm.schedule}
                onChange={(event) =>
                  onChange("schedule", event.target.value)
                }
                placeholder="e.g. Saturday, Monday, Wednesday"
                className="w-full rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
              />
            </div>

            {/* DESCRIPTION */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                Description
              </label>

              <textarea
                rows={3}
                value={batchForm.description}
                onChange={(event) =>
                  onChange("description", event.target.value)
                }
                className="w-full resize-none rounded-lg border border-zinc-200 px-3 py-2.5 text-xs outline-none focus:border-zinc-900"
              />
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-2 border-t border-zinc-100 px-5 py-4">
          <button
            type="button"
            disabled={isProcessing}
            onClick={onClose}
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
  );
};

export default BatchEditModal;
