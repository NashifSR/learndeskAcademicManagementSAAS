
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";
import AssetManager from "@/API/ui/AssetManager";

import { Users, Plus, X, UserRoundCog } from "lucide-react";

// ============================================================
// FORM CONFIGURATION
// ============================================================

const STUDENT_FORM_FIELDS = [
  {
    name: "name",
    label: "Student Name",
    type: "text",
    required: true,
    placeholder: "Enter student's full name",
  },
  {
    name: "studentPhoto",
    label: "Student Photograph",
    type: "image",
    accept: "image/*",
  },
  {
    name: "birthRegistrationNumber",
    label: "Birth Registration Number",
    type: "text",
    required: false,
    placeholder: "Enter birth registration number",
  },
  {
    name: "dateOfBirth",
    label: "Date of Birth",
    type: "date",
    required: true,
  },
  {
    name: "gender",
    label: "Gender",
    type: "select",
    required: true,
    options: [
      { label: "Male", value: "Male" },
      { label: "Female", value: "Female" },
    ],
  },
  {
    name: "fatherName",
    label: "Father's Name",
    type: "text",
    required: true,
    placeholder: "Enter father's full name",
  },
  {
    name: "motherName",
    label: "Mother's Name",
    type: "text",
    required: false,
    placeholder: "Enter mother's full name",
  },
  {
    name: "guardianName",
    label: "Guardian Name",
    type: "text",
    required: true,
    placeholder: "Enter guardian's name",
  },
  {
    name: "guardianPhone",
    label: "Guardian's Phone Number",
    type: "tel",
    required: true,
    placeholder: "01XXXXXXXXX",
  },
  {
    name: "address",
    label: "Present Address",
    type: "textarea",
    required: true,
    placeholder: "Enter student's present address...",
  },
];

// ============================================================
// TABLE CONFIGURATION
// ============================================================

const STUDENT_TABLE_COLUMNS = [
  { key: "name", label: "Student Name" },
  { key: "birthRegistrationNumber", label: "Birth Registration No." },
  { key: "fatherName", label: "Father's Name" },
  { key: "guardianPhone", label: "Guardian's Phone" },
];

// ============================================================
// PAGE COMPONENT
// ============================================================

const PreEnroll = () => {
  const router = useRouter();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const closeModal = () => setIsModalOpen(false);

  // ----------------------------------------------------------
  // KEYBOARD SUPPORT
  // ----------------------------------------------------------

  useEffect(() => {
    if (!isModalOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen]);

  // ----------------------------------------------------------
  // MANAGE STUDENT PROFILE
  // ----------------------------------------------------------

  const handleManageProfile = (student) => {
    // MongoDB asset ID is used internally for navigation.
    const assetId = student?.id || student?._id;

    if (!assetId) {
      console.error("Cannot open student profile: missing asset ID.", student);
      return;
    }

    router.push(`/dashboard/1.academymanagement/studentprofiles/${assetId}`);
  };

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <div className="page-container mx-auto min-h-screen max-w-7xl space-y-6 bg-brand-bg">
      {/* PAGE HEADER */}

      <div className="card page-header mb-0">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-dark text-white shadow-sm">
            <Users size={20} />
          </div>

          <div>
            <h1 className="page-title">
              Pre-Enroll Students
            </h1>

            <p className="page-description">
              Register prospective students and manage their personal and
              guardian information.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="btn btn-primary shrink-0"
        >
          <Plus size={15} />
          <span>Register New Student</span>
        </button>
      </div>

      {/* STUDENT DIRECTORY */}

      <div className="card">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="section-title mb-0 text-sm font-bold">
              Registered Students
            </h2>

            <p className="page-description mt-1 text-xs">
              Prospective student records. Batch enrollment is managed
              separately through Class Admission.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-medium text-brand-muted">
            <UserRoundCog size={15} />
            Student Profiles
          </div>
        </div>

        <AssetManager
          type="student"
          title=""
          tableColumns={STUDENT_TABLE_COLUMNS}
          TableComponent="alpha"
          ModalComponent="alpha"
          rowActionLabel="Manage Profile"
          onRowAction={handleManageProfile}
        />
      </div>

      {/* REGISTER STUDENT MODAL */}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/40 p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-brand-border bg-brand-card shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-brand-border bg-brand-bg/50 px-6 py-4">
              <div>
                <h3
                  id="student-modal-title"
                  className="text-base font-bold text-brand-dark"
                >
                  Register New Student
                </h3>

                <p className="mt-1 text-xs text-brand-muted">
                  Create a student profile before batch enrollment.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="rounded-lg p-1 text-brand-muted transition hover:bg-brand-bg hover:text-brand-muted"
              >
                <X size={18} />
              </button>
            </div>

            {/* STUDENT FORM */}

            <div className="max-h-[80vh] overflow-y-auto p-6">
              <UniversalDataCollectionTemplate
                title=""
                description="Enter the student's personal, guardian and registration information."
                metadata={{
                  type: "student",
                  business: "madrasa",
                }}
                fields={STUDENT_FORM_FIELDS}
                onSuccessCallback={closeModal}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PreEnroll;
