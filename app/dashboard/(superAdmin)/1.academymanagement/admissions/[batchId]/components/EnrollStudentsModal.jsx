"use client";

import React from "react";
import {
  X,
  Search,
  Loader2,
  AlertCircle,
} from "lucide-react";

const EnrollStudentsModal = ({
  enrollmentError,
  studentSearch,
  setStudentSearch,
  availableStudents,
  selectedStudent,
  isProcessing,
  onClose,
  onEnroll,
  getId,
  getStudentName,
  getStudentCode,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-brand-border bg-brand-card shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-brand-border p-5">
          <div>
            <h2 className="text-base font-bold text-brand-dark">
              Enroll Existing Students
            </h2>
            <p className="mt-1 text-xs text-brand-muted">
              Students with an existing active enrollment must be managed
              from their current batch.
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={isProcessing}
            aria-label="Close"
          >
            <X size={19} className="text-brand-muted" />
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
              className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted"
            />
            <input
              value={studentSearch}
              onChange={(event) => setStudentSearch(event.target.value)}
              placeholder="Search student name, ID or guardian..."
              className="w-full rounded-lg border border-brand-border py-2.5 pl-9 pr-3 text-xs outline-none focus:border-brand-dark"
            />
          </div>

          {availableStudents.length === 0 ? (
            <div className="py-10 text-center text-xs text-brand-muted">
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
                    className="flex items-center justify-between gap-3 rounded-lg border border-brand-border p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-brand-dark">
                        {getStudentName(student)}
                      </p>
                      <p className="mt-1 text-[11px] text-brand-muted">
                        Guardian: {data.guardianName || "—"}
                      </p>
                      <p className="mt-1 break-all font-mono text-[10px] text-brand-muted">
                        Student ID: {getStudentCode(student)}
                      </p>
                    </div>

                    <button
                      disabled={isProcessing}
                      onClick={() => onEnroll(student)}
                      className="shrink-0 rounded-lg bg-brand-dark px-3 py-2 text-[11px] font-semibold text-white disabled:opacity-50"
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
  );
};

export default EnrollStudentsModal;