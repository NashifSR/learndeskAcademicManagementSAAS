
"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";
import useAssets from "@/API/useAssets";
import { PROGRAMME_LEVELS } from "./programmeConfig";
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
      fees: [{ ...FEE_INITIAL_DATA }],
    }),
    [gradeDetails, profileData.defaultMedium],
  );

  if (profileLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <Loader2 className="h-6 w-6 animate-spin text-zinc-500" />
        <span className="ml-2 text-xs text-zinc-500">
          Loading institute profile...
        </span>
      </div>
    );
  }

  if (profileError) {
    return (
      <div className="min-h-screen bg-zinc-50 p-6">
        <div className="mx-auto max-w-3xl rounded-xl border border-red-200 bg-white p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
            <AlertCircle size={18} />
            Could not load institute profile.
          </div>

          <p className="mt-2 text-xs text-zinc-500">
            {profileError?.message || "Please try again."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-5xl space-y-6 bg-zinc-50 p-6">
      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex w-fit items-center gap-2 text-xs font-semibold text-zinc-500 transition hover:text-zinc-950"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-sm">
            <School size={20} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
              Create New Class
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500">
              Define a reusable academic level for{" "}
              {profileData.name || "your institute"}.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-sm font-bold text-zinc-900">
          1. Select Class
        </h2>

        <p className="mb-4 text-xs text-zinc-500">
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
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400"
              }`}
            >
              {grade.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-sm font-bold text-zinc-900">
          2. Class Details & Fee Structure
        </h2>

        <p className="mb-5 text-xs text-zinc-500">
          Review the class information and configure its fees before saving.
        </p>

        {gradeDetails ? (
          <>
            <div className="mb-5 flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-600">
              <span className="font-semibold text-zinc-900">Selected:</span>

              <span className="rounded bg-white px-2 py-0.5 font-medium text-zinc-800 ring-1 ring-zinc-200">
                {gradeDetails.label}
              </span>

              <span className="text-zinc-400">/</span>

              <span className="rounded bg-white px-2 py-0.5 font-medium text-zinc-800 ring-1 ring-zinc-200">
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
          <div className="rounded-lg border border-dashed border-zinc-200 p-10 text-center">
            <BookOpen size={30} className="mx-auto mb-3 text-zinc-400" />

            <p className="text-sm font-medium text-zinc-700">
              Select a class to continue
            </p>

            <p className="mt-1 text-xs text-zinc-500">
              The class name and code will be generated from your selection.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateClass;
