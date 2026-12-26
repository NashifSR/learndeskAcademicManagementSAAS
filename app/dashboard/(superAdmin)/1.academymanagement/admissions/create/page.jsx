"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";

import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";

import {
  Layers,
  ArrowLeft,
} from "lucide-react";

// ============================================================
// CONSTANTS & OPTIONS
// ============================================================

const ADMISSIONS_PATH = "/dashboard/1.academymanagement/admissions";
const CURRENT_YEAR = String(new Date().getFullYear());

const BATCH_NAME_OPTIONS = [
  ...Array.from({ length: 10 }, (_, index) => ({
    label: `Batch ${index + 1}`,
    value: `Batch ${index + 1}`,
  })),
  { label: "Morning A", value: "Morning A" },
  { label: "Morning B", value: "Morning B" },
  { label: "Evening A", value: "Evening A" },
  { label: "Evening B", value: "Evening B" },
];

const CAPACITY_OPTIONS = [10, 15, 20, 25, 30, 40, 50, 60].map((number) => ({
  label: `${number} Students`,
  value: String(number),
}));

const SCHEDULE_OPTIONS = [
  { label: "Early Morning (6:00 AM – 8:00 AM)", value: "Early Morning (6:00 AM – 8:00 AM)" },
  { label: "Morning (8:00 AM – 10:00 AM)", value: "Morning (8:00 AM – 10:00 AM)" },
  { label: "Late Morning (10:00 AM – 12:00 PM)", value: "Late Morning (10:00 AM – 12:00 PM)" },
  { label: "Afternoon (12:00 PM – 2:00 PM)", value: "Afternoon (12:00 PM – 2:00 PM)" },
  { label: "Late Afternoon (2:00 PM – 4:00 PM)", value: "Late Afternoon (2:00 PM – 4:00 PM)" },
  { label: "Evening (4:00 PM – 6:00 PM)", value: "Evening (4:00 PM – 6:00 PM)" },
  { label: "Weekend", value: "Weekend" },
  { label: "Flexible Schedule", value: "Flexible" },
];

const ACADEMIC_YEAR_OPTIONS = [
  Number(CURRENT_YEAR) - 1,
  Number(CURRENT_YEAR),
  Number(CURRENT_YEAR) + 1,
  Number(CURRENT_YEAR) + 2,
].map((year) => ({
  label: String(year),
  value: String(year),
}));

// ============================================================
// BATCH FORM FIELDS
// ============================================================

const BATCH_FORM_FIELDS = [
  {
    name: "classId",
    label: "Select Class",
    type: "relation",
    required: true,
    fullWidth: false,
    placeholder: "Choose a class",
    relation: {
      assetType: "class",
      labelField: "data.title",
      valueField: "id",
      filters: {
        "data.status": "active",
      },
      populate: {
        className: "data.title",
        classCode: "data.code",
      },
    },
  },
  {
    name: "batchName",
    label: "Batch Name",
    type: "select",
    required: true,
    fullWidth: false,
    options: BATCH_NAME_OPTIONS,
    defaultValue: "Batch 1",
  },
  {
    name: "className",
    label: "Selected Class",
    type: "text",
    required: false,
    fullWidth: false,
    disabled: true,
  },
  {
    name: "classCode",
    label: "Class Code",
    type: "text",
    required: false,
    fullWidth: false,
    disabled: true,
  },
  {
    name: "batchCode",
    label: "Batch Code (Optional)",
    type: "text",
    required: false,
    fullWidth: false,
    placeholder: "e.g. NUR-B1",
    maxLength: 30,
  },
  {
    name: "academicYear",
    label: "Academic Year",
    type: "select",
    required: true,
    fullWidth: false,
    options: ACADEMIC_YEAR_OPTIONS,
    defaultValue: CURRENT_YEAR,
  },
  {
    name: "instructorId",
    label: "Assigned Teacher / Ustadh (Optional)",
    type: "relation",
    required: false,
    fullWidth: false,
    relation: {
      assetType: "staff",
      labelField: "data.fullName",
      valueField: "id",
      filters: {
        "data.employmentStatus": "active",
      },
      populate: {
        instructorName: "data.fullName",
      },
    },
  },
  {
    name: "status",
    label: "Admission Status",
    type: "select",
    required: true,
    fullWidth: false,
    options: [
      { label: "Open for Admission", value: "open" },
      { label: "Running", value: "running" },
      { label: "Completed", value: "completed" },
      { label: "Closed", value: "closed" },
    ],
    defaultValue: "open",
  },
  {
    name: "startDate",
    label: "Batch Start Date",
    type: "date",
    required: true,
    fullWidth: false,
  },
  {
    name: "endDate",
    label: "Expected End Date (Optional)",
    type: "date",
    required: false,
    fullWidth: false,
  },
  {
    name: "capacity",
    label: "Maximum Student Capacity",
    type: "select",
    required: false,
    fullWidth: false,
    options: CAPACITY_OPTIONS,
    placeholder: "Choose student capacity",
  },
  {
    name: "schedule",
    label: "Class Time",
    type: "select",
    required: false,
    fullWidth: false,
    options: SCHEDULE_OPTIONS,
    placeholder: "Choose a class time",
  },
  {
    name: "batchMode",
    label: "Batch Type",
    type: "select",
    required: false,
    fullWidth: false,
    options: [
      { label: "Regular", value: "regular" },
      { label: "Intensive", value: "intensive" },
      { label: "Weekend", value: "weekend" },
    ],
    defaultValue: "regular",
  },
  {
    name: "allowLateAdmission",
    label: "Allow students to join after the batch starts",
    type: "checkbox",
    required: false,
    fullWidth: true,
  },
  {
    name: "description",
    label: "Additional Notes (Optional)",
    type: "textarea",
    required: false,
    fullWidth: true,
    placeholder: "Any additional information about this batch...",
    rows: 2,
  },
];

// ============================================================
// PAGE COMPONENT
// ============================================================

const CreateBatch = () => {
  const router = useRouter();

  const metadata = useMemo(
    () => ({
      type: "batches",
      business: "education",
      visibility: "private",
    }),
    [],
  );

  const initialData = useMemo(
    () => ({
      batchName: "Batch 1",
      academicYear: CURRENT_YEAR,
      status: "open",
      batchMode: "regular",
      allowLateAdmission: false,
    }),
    [],
  );

  return (
    <div className="mx-auto min-h-screen max-w-5xl space-y-6 bg-brand-bg p-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 rounded-xl border border-brand-border bg-brand-card p-6 shadow-sm">
        <button
          type="button"
          onClick={() => router.push(ADMISSIONS_PATH)}
          className="inline-flex w-fit items-center gap-2 text-xs font-semibold text-brand-muted transition hover:text-brand-dark"
        >
          <ArrowLeft size={16} />
          Back to Class Admission
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-dark text-white shadow-sm">
            <Layers size={20} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-brand-dark sm:text-2xl">
              Create New Batch
            </h1>
            <p className="mt-0.5 text-xs text-brand-muted">
              Choose a class, select a batch name and configure its schedule.
            </p>
          </div>
        </div>
      </div>

      {/* FORM */}
      <div className="rounded-xl border border-brand-border bg-brand-card p-6 shadow-sm">
        <h2 className="mb-1 text-sm font-bold text-brand-dark">
          Batch Information
        </h2>
        <p className="mb-5 text-xs text-brand-muted">
          Only the class, batch name, academic year and start date are required.
          Other details can be added when needed.
        </p>

        <UniversalDataCollectionTemplate
          title=""
          description=""
          metadata={metadata}
          initialData={initialData}
          fields={BATCH_FORM_FIELDS}
          onSuccessCallback={() => {
            router.push(ADMISSIONS_PATH);
          }}
        />
      </div>
    </div>
  );
};

export default CreateBatch;