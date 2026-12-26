
"use client";

import React, { useMemo } from "react";
import { useParams, useRouter } from "next/navigation";

import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";
import useAssets from "@/API/useAssets";

import {
  School,
  ArrowLeft,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { FEE_FORM_FIELDS } from "../../createClass/feeConfig";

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

const EditClass = () => {
  const router = useRouter();
  const params = useParams();

  const classId = params?.id;

  const {
    assets,
    loading,
    error,
  } = useAssets({
    type: "class",
  });

  const classAsset = useMemo(() => {
    if (!Array.isArray(assets) || !classId) return null;

    return assets.find(
      (asset) =>
        String(asset.id) === String(classId) ||
        String(asset._id) === String(classId),
    ) || null;
  }, [assets, classId]);

  const classData = useMemo(() => {
    if (!classAsset) return {};

    return classAsset.data &&
      typeof classAsset.data === "object" &&
      !Array.isArray(classAsset.data)
      ? classAsset.data
      : classAsset;
  }, [classAsset]);

  const initialData = useMemo(
    () => ({
      ...classData,
      fees: Array.isArray(classData.fees) ? classData.fees : [],
    }),
    [classData],
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-bg">
        <Loader2 className="h-6 w-6 animate-spin text-brand-muted" />
        <span className="ml-2 text-xs text-brand-muted">
          Loading class information...
        </span>
      </div>
    );
  }

  if (error || !classAsset) {
    return (
      <div className="min-h-screen bg-brand-bg p-6">
        <div className="mx-auto max-w-3xl rounded-xl border border-brand-border bg-brand-card p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
            <AlertCircle size={18} />
            {error ? "Could not load class." : "Class not found."}
          </div>

          <p className="mt-2 text-xs text-brand-muted">
            {error?.message || "The requested class may have been deleted."}
          </p>

          <button
            type="button"
            onClick={() => router.back()}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-dark px-4 py-2 text-xs font-semibold text-white"
          >
            <ArrowLeft size={14} />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-5xl space-y-6 bg-brand-bg p-6">
      <div className="rounded-xl border border-brand-border bg-brand-card p-6 shadow-sm">
        <button
          type="button"
          onClick={() => router.back()}
          className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-brand-muted transition hover:text-brand-dark"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-dark text-white">
            <School size={20} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-brand-dark sm:text-2xl">
              Edit Class
            </h1>

            <p className="mt-0.5 text-xs text-brand-muted">
              Update class details and fee structure for{" "}
              {classData.title || "this class"}.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-brand-border bg-brand-card p-6 shadow-sm">
        <h2 className="mb-1 text-sm font-bold text-brand-dark">
          Class Details & Fee Structure
        </h2>

        <p className="mb-5 text-xs text-brand-muted">
          Make your changes and save the updated class information.
        </p>

        <UniversalDataCollectionTemplate
          key={classId}
          title=""
          description=""
          assetId={classAsset.id || classAsset._id}
          initialData={initialData}
          metadata={{
            type: "class",
            business: "education",
            visibility: classAsset.visibility || "private",
          }}
          fields={CLASS_FORM_FIELDS}
          submitLabel="Save Changes"
          onSuccessCallback={() => router.back()}
        />
      </div>
    </div>
  );
};

export default EditClass;
