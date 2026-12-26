
"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";
import useAssets from "@/API/useAssets";
import {
  PROGRAMME_LEVELS,
  getProgrammeSubjects,
} from "./programmeConfig";
import { FEE_FORM_FIELDS, FEE_INITIAL_DATA } from "./feeConfig";

import {
  School,
  ArrowLeft,
  BookOpen,
  Loader2,
  AlertCircle,
} from "lucide-react";

const getProfileData = (profile) => {
  if (!profile || typeof profile !== "object") return {};

  if (
    profile.data &&
    typeof profile.data === "object" &&
    !Array.isArray(profile.data)
  ) {
    return profile.data;
  }

  return profile;
};

const SUBJECT_FORM_FIELDS = [
  {
    name: "name",
    label: "Subject Name",
    type: "text",
    required: true,
    placeholder: "e.g. Bangla",
  },
  {
    name: "code",
    label: "Subject Code",
    type: "text",
    required: true,
    placeholder: "e.g. BAN",
  },
  {
    name: "type",
    label: "Subject Type",
    type: "select",
    required: true,
    options: [
      { label: "Compulsory", value: "compulsory" },
      { label: "Optional", value: "optional" },
    ],
  },
];

const CLASS_FORM_FIELDS = [
  {
    name: "title",
    label: "Class Title",
    type: "text",
    required: true,
    fullWidth: false,
    placeholder: "e.g. Class 1",
  },
  {
    name: "code",
    label: "Class Code",
    type: "text",
    required: true,
    fullWidth: false,
    placeholder: "e.g. C1",
  },
  {
    name: "medium",
    label: "Instruction Medium",
    type: "select",
    required: false,
    fullWidth: false,
    options: [
      { label: "Bangla", value: "bangla" },
      { label: "English", value: "english" },
      { label: "Arabic", value: "arabic" },
      { label: "Bilingual", value: "bilingual" },
    ],
  },
  {
    name: "stream",
    label: "Stream / Track",
    type: "select",
    required: false,
    fullWidth: false,
    options: [
      { label: "General", value: "general" },
      { label: "Science", value: "science" },
      { label: "Humanities / Arts", value: "humanities" },
      { label: "Business Studies", value: "commerce" },
      { label: "Hifz / Kitab", value: "madrasa" },
    ],
  },
  {
    name: "defaultCapacity",
    label: "Default Batch Capacity",
    type: "number",
    required: false,
    fullWidth: false,
    min: 1,
    placeholder: "e.g. 40",
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    required: true,
    fullWidth: false,
    options: [
      { label: "Active", value: "active" },
      { label: "Draft", value: "draft" },
      { label: "Archived", value: "archived" },
    ],
  },
  {
    name: "description",
    label: "Syllabus / Notes",
    type: "textarea",
    required: false,
    fullWidth: true,
    placeholder: "Curriculum notes, prerequisites, or remarks...",
    rows: 3,
  },
  {
    name: "subjects",
    label: "Subjects",
    type: "repeater",
    required: false,
    fullWidth: true,
    itemLabel: "Subject",
    addLabel: "Add Subject",
    fields: SUBJECT_FORM_FIELDS,
  },
  {
    name: "fees",
    label: "Fee Structure",
    type: "repeater",
    required: false,
    fullWidth: true,
    itemLabel: "Fee",
    addLabel: "Add Fee",
    fields: FEE_FORM_FIELDS,
  },
];

const CreateClass = () => {
  const router = useRouter();
  const [selectedGrade, setSelectedGrade] = useState("");

  const {
    assets: profileAssets,
    loading: profileLoading,
    error: profileError,
  } = useAssets({
    type: "business_profile",
  });

  const instituteProfile = useMemo(
    () => (Array.isArray(profileAssets) ? profileAssets[0] || null : null),
    [profileAssets],
  );

  const profileData = useMemo(
    () => getProfileData(instituteProfile),
    [instituteProfile],
  );

  const availableLevels = PROGRAMME_LEVELS.general || [];

  const gradeDetails = availableLevels.find(
    (grade) => grade.value === selectedGrade,
  );

  const classInitialData = useMemo(
    () => ({
      category: "general",
      grade: gradeDetails?.value || "",
      title: gradeDetails?.title || "",
      code: gradeDetails?.code || "",
      medium: profileData.defaultMedium || "bangla",
      stream: "general",
      defaultCapacity: 40,
      status: "active",
      description: "",
      subjects: gradeDetails
        ? getProgrammeSubjects("general", gradeDetails.value)
        : [],
      fees: [{ ...FEE_INITIAL_DATA }],
    }),
    [gradeDetails, profileData.defaultMedium],
  );

  if (profileLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-bg">
        <Loader2 className="h-6 w-6 animate-spin text-brand-muted" />
        <span className="ml-2 text-xs text-brand-muted">
          Loading institute profile...
        </span>
      </div>
    );
  }

  if (profileError) {
    return (
      <div className="min-h-screen bg-brand-bg p-6">
        <div className="mx-auto max-w-3xl rounded-xl border border-red-200 bg-brand-card p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
            <AlertCircle size={18} />
            Could not load institute profile.
          </div>

          <p className="mt-2 text-xs text-brand-muted">
            {profileError?.message || "Please try again."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-5xl space-y-6 bg-brand-bg p-6">
      <div className="flex flex-col gap-4 rounded-xl border border-brand-border bg-brand-card p-6 shadow-sm">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex w-fit items-center gap-2 text-xs font-semibold text-brand-muted transition hover:text-brand-dark"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-dark text-white shadow-sm">
            <School size={20} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-brand-dark sm:text-2xl">
              Create New Class
            </h1>
            <p className="mt-0.5 text-xs text-brand-muted">
              Define a reusable academic level for{" "}
              {profileData.name || "your institute"}.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-brand-border bg-brand-card p-6 shadow-sm">
        <h2 className="mb-1 text-sm font-bold text-brand-dark">
          1. Select Class
        </h2>

        <p className="mb-4 text-xs text-brand-muted">
          Choose the academic level you want to create.
        </p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {availableLevels.map((grade) => (
            <button
              key={grade.value}
              type="button"
              onClick={() => setSelectedGrade(grade.value)}
              className={`rounded-lg border p-4 text-left text-sm font-semibold transition ${
                selectedGrade === grade.value
                  ? "border-brand-dark bg-brand-dark text-white"
                  : "border-brand-border bg-brand-card text-foreground hover:border-brand-muted/50"
              }`}
            >
              {grade.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-brand-border bg-brand-card p-6 shadow-sm">
        <h2 className="mb-1 text-sm font-bold text-brand-dark">
          2. Class Details, Subjects & Fees
        </h2>

        <p className="mb-5 text-xs text-brand-muted">
          Review the class information, customize its subjects, and configure fees before saving.
        </p>

        {gradeDetails ? (
          <>
            <div className="mb-5 flex flex-wrap items-center gap-2 rounded-lg border border-brand-border bg-brand-bg px-4 py-3 text-xs text-brand-muted">
              <span className="font-semibold text-brand-dark">Selected:</span>

              <span className="rounded bg-brand-card px-2 py-0.5 font-medium text-foreground ring-1 ring-brand-border">
                {gradeDetails.label}
              </span>

              <span className="text-brand-muted">/</span>

              <span className="rounded bg-brand-card px-2 py-0.5 font-medium text-foreground ring-1 ring-brand-border">
                {gradeDetails.code}
              </span>
            </div>

            <UniversalDataCollectionTemplate
              key={selectedGrade}
              title=""
              description=""
              initialData={classInitialData}
              metadata={{
                type: "class",
                business: "education",
                visibility: "private",
              }}
              fields={CLASS_FORM_FIELDS}
              onSuccessCallback={() => router.back()}
            />
          </>
        ) : (
          <div className="rounded-lg border border-dashed border-brand-border p-10 text-center">
            <BookOpen size={30} className="mx-auto mb-3 text-brand-muted" />

            <p className="text-sm font-medium text-foreground">
              Select a class to continue
            </p>

            <p className="mt-1 text-xs text-brand-muted">
              The class name and code will be generated from your selection.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateClass;
