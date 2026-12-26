
"use client";

import React from "react";
import {
  ArrowLeft,
  Users,
  UserPlus,
  BookOpen,
  GraduationCap,
  Ban,
  History,
  Pencil,
  UserCog,
  CalendarDays,
  Clock,
} from "lucide-react";

const BatchOverview = ({
  batch,
  batchStatus,
  enrollmentStats,
  isProcessing,
  onBack,
  onEdit,
  onEnroll,
  onStatusChange,
  getBatchName,
  getStatusStyle,
}) => {
  const batchStatuses = ["open", "running", "completed", "closed"];

  const summaryItems = [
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
  ];

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <button
          onClick={onBack}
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
              onClick={onEdit}
              disabled={isProcessing}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
            >
              <Pencil size={14} />
              Edit Batch
            </button>

            <button
              onClick={onEnroll}
              disabled={["completed", "closed"].includes(batchStatus)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <UserPlus size={15} />
              Enroll Existing Students
            </button>
          </div>
        </div>
      </div>

      {/* ENROLLMENT SUMMARY */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryItems.map((item) => {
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
          <h2 className="text-sm font-bold text-zinc-900">
            Batch Details
          </h2>

          <div className="flex items-center gap-2">
            <label className="text-[11px] font-medium text-zinc-500">
              Batch Status
            </label>

            <select
              value={batchStatus}
              disabled={isProcessing}
              onChange={(event) => onStatusChange(event.target.value)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium capitalize outline-none focus:border-zinc-900 disabled:opacity-50"
            >
              {batchStatuses.map((status) => (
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
            <p className="text-[11px] text-zinc-400">
              Description
            </p>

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
    </div>
  );
};

export default BatchOverview;
