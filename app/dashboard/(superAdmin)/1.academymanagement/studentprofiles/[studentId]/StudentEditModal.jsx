
"use client";

import React, { useEffect, useState } from "react";

import {
  X,
  Save,
  RefreshCw,
  AlertCircle,
  Camera,
  User,
  Trash2,
} from "lucide-react";

// ============================================================
// HELPERS
// ============================================================

const EDITABLE_FIELDS = [
  "formNumber",
  "admissionDate",
  "admissionClass",
  "serialNumber",
  "studentNameBn",
  "studentNameEn",
  "birthRegNumber",
  "dateOfBirth",
  "bloodGroup",

  "presentAddress.houseRoad",
  "presentAddress.village",
  "presentAddress.postOffice",
  "presentAddress.upazila",
  "presentAddress.district",

  "permanentAddress.houseRoad",
  "permanentAddress.village",
  "permanentAddress.postOffice",
  "permanentAddress.upazila",
  "permanentAddress.district",

  "fatherName",
  "fatherOccupation",
  "fatherPhone",
  "motherName",
  "motherOccupation",
  "motherPhone",
  "guardianName",
  "guardianRelation",
  "guardianPhone",
  "declarationAccepted",
  "verifyingTeacher",
];

const toInputDate = (date) => {
  if (!date) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(String(date))) {
    return String(date);
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getField = (data, path) => {
  if (!data || !path) return "";

  if (Object.prototype.hasOwnProperty.call(data, path)) {
    return data[path] ?? "";
  }

  return (
    path.split(".").reduce((value, key) => value?.[key], data) ?? ""
  );
};

const formatAddress = (address) => {
  if (!address) return "";

  if (typeof address === "string") return address;

  if (typeof address === "object") {
    return Object.values(address).filter(Boolean).join(", ");
  }

  return "";
};

// Supports the Cloudinary object format used by existing staff records.
const getImageUrl = (value) => {
  if (!value) return "";

  if (typeof value === "string") return value;

  if (typeof value === "object") {
    return (
      value.secure_url ||
      value.url ||
      value.imageUrl ||
      value.photoURL ||
      value.src ||
      ""
    );
  }

  return "";
};

const createEditForm = (data = {}) => {
  const form = {};

  EDITABLE_FIELDS.forEach((field) => {
    let value = getField(data, field);

    if (field === "studentNameEn") {
      value = data.studentNameEn || data.name || "";
    }

    if (field === "studentNameBn") {
      value = data.studentNameBn || data.nameBangla || "";
    }

    if (field === "birthRegNumber") {
      value =
        data.birthRegNumber ||
        data.birthRegistrationNumber ||
        "";
    }

    if (field === "admissionClass") {
      value = data.admissionClass || data.className || "";
    }

    if (field === "admissionDate" || field === "dateOfBirth") {
      form[field] = toInputDate(value);
    } else if (field === "declarationAccepted") {
      form[field] = value === true || value === "true";
    } else {
      form[field] = value ?? "";
    }
  });

  form.legacyName = data.name || "";
  form.legacyStudentId = data.studentId || "";
  form.legacyGender = data.gender || "";
  form.legacyAddress = formatAddress(data.address);
  form.legacyStatus = data.status || "";
  form.notes = data.notes || "";

  return form;
};

// ============================================================
// STYLES
// ============================================================

const inputClass =
  "w-full rounded-lg border border-brand-border px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 disabled:cursor-not-allowed disabled:bg-brand-bg";

// ============================================================
// REUSABLE FORM COMPONENTS
// ============================================================

const FormField = ({ label, required = false, children }) => (
  <div className="space-y-1.5">
    <label className="block text-sm font-medium text-foreground">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>

    {children}
  </div>
);

const TextInput = ({
  label,
  value,
  onChange,
  type = "text",
  required = false,
}) => (
  <FormField label={label} required={required}>
    <input
      type={type}
      required={required}
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value)}
      className={inputClass}
    />
  </FormField>
);

const EditSection = ({ title, children }) => (
  <div>
    <h3 className="mb-3 border-b pb-2 text-sm font-semibold text-foreground">
      {title}
    </h3>

    {children}
  </div>
);

const AddressFields = ({ prefix, form, onChange }) => {
  const fields = [
    { key: "houseRoad", label: "House / Road No." },
    { key: "village", label: "Village" },
    { key: "postOffice", label: "Post Office" },
    { key: "upazila", label: "Upazila" },
    { key: "district", label: "District" },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((field) => {
        const name = `${prefix}.${field.key}`;

        return (
          <TextInput
            key={name}
            label={field.label}
            value={form[name]}
            onChange={(value) => onChange(name, value)}
          />
        );
      })}
    </div>
  );
};

// ============================================================
// MAIN MODAL
// ============================================================

const StudentEditModal = ({
  studentId,
  studentData = {},
  updateAsset,
  refreshStudents,
  onClose,
}) => {
  const [editForm, setEditForm] = useState(() =>
    createEditForm(studentData)
  );

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // PHOTO STATE
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [photoError, setPhotoError] = useState("");

  const existingPhotoUrl = getImageUrl(studentData.photo);

  // Create and clean up local image preview URL.
  useEffect(() => {
    if (!selectedPhoto) {
      setPhotoPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedPhoto);

    setPhotoPreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedPhoto]);

  const displayedPhoto = photoPreview || existingPhotoUrl;

  // ============================================================
  // FORM HANDLERS
  // ============================================================

  const handleFormChange = (field, value) => {
    setEditForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSaveError("");
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0] || null;

    if (!file) return;

    setPhotoError("");

    if (!file.type.startsWith("image/")) {
      setPhotoError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setPhotoError("The photo must be smaller than 10 MB.");
      event.target.value = "";
      return;
    }

    setSelectedPhoto(file);
    setSaveError("");

    // Allow selecting the same file again.
    event.target.value = "";
  };

  const handleRemoveSelectedPhoto = () => {
    setSelectedPhoto(null);
    setPhotoError("");
  };

  const closeModal = () => {
    if (saving) return;
    onClose?.();
  };

  // ============================================================
  // VALIDATION
  // ============================================================

  const validateForm = () => {
    if (
      !String(editForm.studentNameEn || "").trim() &&
      !String(editForm.studentNameBn || "").trim()
    ) {
      return "Enter the student's Bengali or English name.";
    }

    return "";
  };

  // ============================================================
  // SAVE PROFILE
  // ============================================================

  const handleSaveProfile = async (event) => {
    event.preventDefault();

    if (!studentId || !updateAsset) {
      setSaveError(
        "Student information or update function is missing."
      );
      return;
    }

    const validationError = validateForm();

    if (validationError) {
      setSaveError(validationError);
      return;
    }

    try {
      setSaving(true);
      setSaveError("");

      const studentNameEn = String(
        editForm.studentNameEn || ""
      ).trim();

      const studentNameBn = String(
        editForm.studentNameBn || ""
      ).trim();

      const birthRegNumber = String(
        editForm.birthRegNumber || ""
      ).trim();

      const admissionClass = String(
        editForm.admissionClass || ""
      ).trim();

      // Preserve existing data and uploaded document references.
      const updatedData = {
        ...studentData,

        formNumber: String(editForm.formNumber || "").trim(),
        admissionDate: editForm.admissionDate || "",
        admissionClass,
        serialNumber: String(editForm.serialNumber || "").trim(),

        studentNameBn,
        studentNameEn,
        birthRegNumber,

        dateOfBirth: editForm.dateOfBirth || "",
        bloodGroup: editForm.bloodGroup || "",

        fatherName: String(editForm.fatherName || "").trim(),
        fatherOccupation: String(editForm.fatherOccupation || "").trim(),
        fatherPhone: String(editForm.fatherPhone || "").trim(),

        motherName: String(editForm.motherName || "").trim(),
        motherOccupation: String(editForm.motherOccupation || "").trim(),
        motherPhone: String(editForm.motherPhone || "").trim(),

        guardianName: String(editForm.guardianName || "").trim(),
        guardianRelation: String(editForm.guardianRelation || "").trim(),
        guardianPhone: String(editForm.guardianPhone || "").trim(),

        declarationAccepted: Boolean(editForm.declarationAccepted),

        verifyingTeacher: String(
          editForm.verifyingTeacher || ""
        ).trim(),

        "presentAddress.houseRoad": String(
          editForm["presentAddress.houseRoad"] || ""
        ).trim(),

        "presentAddress.village": String(
          editForm["presentAddress.village"] || ""
        ).trim(),

        "presentAddress.postOffice": String(
          editForm["presentAddress.postOffice"] || ""
        ).trim(),

        "presentAddress.upazila": String(
          editForm["presentAddress.upazila"] || ""
        ).trim(),

        "presentAddress.district": String(
          editForm["presentAddress.district"] || ""
        ).trim(),

        "permanentAddress.houseRoad": String(
          editForm["permanentAddress.houseRoad"] || ""
        ).trim(),

        "permanentAddress.village": String(
          editForm["permanentAddress.village"] || ""
        ).trim(),

        "permanentAddress.postOffice": String(
          editForm["permanentAddress.postOffice"] || ""
        ).trim(),

        "permanentAddress.upazila": String(
          editForm["permanentAddress.upazila"] || ""
        ).trim(),

        "permanentAddress.district": String(
          editForm["permanentAddress.district"] || ""
        ).trim(),
      };

      // ========================================================
      // LEGACY SCHEMA COMPATIBILITY
      // ========================================================

      if (studentData.name !== undefined) {
        updatedData.name = studentNameEn;
      }

      if (studentData.nameBangla !== undefined) {
        updatedData.nameBangla = studentNameBn;
      }

      if (studentData.birthRegistrationNumber !== undefined) {
        updatedData.birthRegistrationNumber = birthRegNumber;
      }

      if (studentData.className !== undefined) {
        updatedData.className = admissionClass;
      }

      if (studentData.studentId !== undefined) {
        updatedData.studentId = String(
          editForm.serialNumber || ""
        ).trim();
      }

      if (studentData.gender !== undefined) {
        updatedData.gender = String(
          editForm.legacyGender || ""
        ).trim();
      }

      if (typeof studentData.address === "string") {
        updatedData.address = String(
          editForm.legacyAddress || ""
        ).trim();
      }

      if (studentData.notes !== undefined) {
        updatedData.notes = String(
          editForm.notes || ""
        ).trim();
      }

      // ========================================================
      // SAVE JSON + OPTIONAL PHOTO FILE
      // ========================================================

      const formDataToSend = new FormData();

      formDataToSend.append(
        "data",
        JSON.stringify({
          type: "student",
          data: updatedData,
        })
      );

      // The backend receives this file under the "photo" field,
      // matching the existing staff photo upload convention.
      if (selectedPhoto) {
        formDataToSend.append("photo", selectedPhoto);
      }

      await updateAsset(studentId, formDataToSend);

      if (refreshStudents) {
        await refreshStudents();
      }

      onClose?.();
    } catch (err) {
      console.error("Failed to update student profile:", err);

      setSaveError(
        err?.response?.data?.error ||
          err?.message ||
          "Could not save the student profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/50 p-3 sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-brand-card shadow-xl">

        {/* HEADER */}

        <div className="flex shrink-0 items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-brand-dark">
              Edit Student Admission Information
            </h2>

            <p className="mt-1 text-xs text-brand-muted">
              Update the student's admission form details.
            </p>
          </div>

          <button
            type="button"
            onClick={closeModal}
            disabled={saving}
            className="rounded-lg p-2 text-brand-muted hover:bg-brand-bg disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* FORM */}

        <form
          onSubmit={handleSaveProfile}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="space-y-6 overflow-y-auto p-5">

            {saveError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                {saveError}
              </div>
            )}

            {/* STUDENT PHOTO */}

            <EditSection title="Student Photograph">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-brand-border bg-brand-bg">
                  {displayedPhoto ? (
                    <img
                      src={displayedPhoto}
                      alt="Student photograph"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User size={48} className="text-brand-muted" />
                  )}
                </div>

                <div className="flex-1 space-y-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Student Photo
                    </p>

                    <p className="mt-1 text-xs text-brand-muted">
                      Upload a clear passport-style photograph.
                      Maximum file size: 10 MB.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-brand-border px-3 py-2 text-sm font-medium text-foreground hover:bg-brand-bg ${
                        saving ? "pointer-events-none opacity-50" : ""
                      }`}
                    >
                      <Camera size={16} />
                      {displayedPhoto ? "Change Photo" : "Upload Photo"}

                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={saving}
                        onChange={handlePhotoChange}
                      />
                    </label>

                    {selectedPhoto && (
                      <button
                        type="button"
                        onClick={handleRemoveSelectedPhoto}
                        disabled={saving}
                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <Trash2 size={15} />
                        Undo Selection
                      </button>
                    )}
                  </div>

                  {selectedPhoto && (
                    <p className="text-xs text-green-700">
                      New photo selected: {selectedPhoto.name}
                    </p>
                  )}

                  {photoError && (
                    <p className="text-xs text-red-600">
                      {photoError}
                    </p>
                  )}

                  <p className="text-xs text-brand-muted">
                    The existing photograph will remain unchanged unless
                    you select a replacement.
                  </p>
                </div>
              </div>
            </EditSection>

            {/* ADMISSION DETAILS */}

            <EditSection title="Admission Details">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <TextInput
                  label="Form Number"
                  value={editForm.formNumber}
                  onChange={(value) =>
                    handleFormChange("formNumber", value)
                  }
                />

                <TextInput
                  label="Serial / Roll Number"
                  value={editForm.serialNumber}
                  onChange={(value) =>
                    handleFormChange("serialNumber", value)
                  }
                />

                <TextInput
                  label="Admission Class"
                  value={editForm.admissionClass}
                  onChange={(value) =>
                    handleFormChange("admissionClass", value)
                  }
                />

                <TextInput
                  label="Admission Date"
                  type="date"
                  value={editForm.admissionDate}
                  onChange={(value) =>
                    handleFormChange("admissionDate", value)
                  }
                />
              </div>
            </EditSection>

            {/* STUDENT DETAILS */}

            <EditSection title="Student Information">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="Student's Name (English)"
                  value={editForm.studentNameEn}
                  onChange={(value) =>
                    handleFormChange("studentNameEn", value)
                  }
                />

                <TextInput
                  label="Student's Name (Bengali)"
                  value={editForm.studentNameBn}
                  onChange={(value) =>
                    handleFormChange("studentNameBn", value)
                  }
                />

                <TextInput
                  label="Birth Certificate / Registration Number"
                  value={editForm.birthRegNumber}
                  onChange={(value) =>
                    handleFormChange("birthRegNumber", value)
                  }
                />

                <TextInput
                  label="Date of Birth"
                  type="date"
                  value={editForm.dateOfBirth}
                  onChange={(value) =>
                    handleFormChange("dateOfBirth", value)
                  }
                />

                <FormField label="Gender">
                  <select
                    value={editForm.legacyGender}
                    onChange={(event) =>
                      handleFormChange("legacyGender", event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </FormField>

                <FormField label="Blood Group">
                  <select
                    value={editForm.bloodGroup}
                    onChange={(event) =>
                      handleFormChange("bloodGroup", event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="">Select blood group</option>

                    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map(
                      (group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      )
                    )}
                  </select>
                </FormField>
              </div>
            </EditSection>

            {/* PRESENT ADDRESS */}

            <EditSection title="Present Address">
              <AddressFields
                prefix="presentAddress"
                form={editForm}
                onChange={handleFormChange}
              />

              <div className="mt-4">
                <FormField label="Existing Address">
                  <textarea
                    rows={2}
                    value={editForm.legacyAddress || ""}
                    onChange={(event) =>
                      handleFormChange("legacyAddress", event.target.value)
                    }
                    className={inputClass}
                    placeholder="House, road, village, area..."
                  />
                </FormField>

                <p className="mt-1 text-xs text-brand-muted">
                  Used for older student records that store the address
                  in a single field.
                </p>
              </div>
            </EditSection>

            {/* PERMANENT ADDRESS */}

            <EditSection title="Permanent Address">
              <AddressFields
                prefix="permanentAddress"
                form={editForm}
                onChange={handleFormChange}
              />
            </EditSection>

            {/* FATHER */}

            <EditSection title="Father's Information">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="Father's Name"
                  value={editForm.fatherName}
                  onChange={(value) =>
                    handleFormChange("fatherName", value)
                  }
                />

                <TextInput
                  label="Father's Occupation"
                  value={editForm.fatherOccupation}
                  onChange={(value) =>
                    handleFormChange("fatherOccupation", value)
                  }
                />

                <TextInput
                  label="Father's Mobile Number"
                  type="tel"
                  value={editForm.fatherPhone}
                  onChange={(value) =>
                    handleFormChange("fatherPhone", value)
                  }
                />
              </div>
            </EditSection>

            {/* MOTHER */}

            <EditSection title="Mother's Information">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="Mother's Name"
                  value={editForm.motherName}
                  onChange={(value) =>
                    handleFormChange("motherName", value)
                  }
                />

                <TextInput
                  label="Mother's Occupation"
                  value={editForm.motherOccupation}
                  onChange={(value) =>
                    handleFormChange("motherOccupation", value)
                  }
                />

                <TextInput
                  label="Mother's Mobile Number"
                  type="tel"
                  value={editForm.motherPhone}
                  onChange={(value) =>
                    handleFormChange("motherPhone", value)
                  }
                />
              </div>
            </EditSection>

            {/* GUARDIAN */}

            <EditSection title="Guardian Information">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="Guardian's Name"
                  value={editForm.guardianName}
                  onChange={(value) =>
                    handleFormChange("guardianName", value)
                  }
                />

                <TextInput
                  label="Relationship with Guardian"
                  value={editForm.guardianRelation}
                  onChange={(value) =>
                    handleFormChange("guardianRelation", value)
                  }
                />

                <TextInput
                  label="Guardian's Mobile Number"
                  type="tel"
                  value={editForm.guardianPhone}
                  onChange={(value) =>
                    handleFormChange("guardianPhone", value)
                  }
                />
              </div>
            </EditSection>

            {/* DECLARATION */}

            <EditSection title="Declaration & Verification">
              <div className="space-y-4">
                <label className="flex items-start gap-3 rounded-lg border p-4">
                  <input
                    type="checkbox"
                    checked={Boolean(editForm.declarationAccepted)}
                    onChange={(event) =>
                      handleFormChange(
                        "declarationAccepted",
                        event.target.checked
                      )
                    }
                    className="mt-1 h-4 w-4 rounded border-brand-border text-brand-primary"
                  />

                  <span>
                    <span className="block text-sm font-medium text-foreground">
                      Guardian Declaration Accepted
                    </span>

                    <span className="mt-1 block text-xs text-brand-muted">
                      Confirm that the guardian has accepted the admission
                      declaration.
                    </span>
                  </span>
                </label>

                <TextInput
                  label="Verifying Teacher's Name"
                  value={editForm.verifyingTeacher}
                  onChange={(value) =>
                    handleFormChange("verifyingTeacher", value)
                  }
                />
              </div>
            </EditSection>

            {/* NOTES */}

            <EditSection title="Additional Notes">
              <textarea
                rows={3}
                value={editForm.notes || ""}
                onChange={(event) =>
                  handleFormChange("notes", event.target.value)
                }
                className={inputClass}
                placeholder="Additional information about the student..."
              />
            </EditSection>

            {/* DOCUMENT NOTICE */}

            <div className="rounded-lg border border-brand-primary/25 bg-brand-primary/10 p-4 text-xs text-brand-primary">
              Uploaded admission documents are preserved when you save
              these changes. Document replacement is not handled by this
              edit form.
            </div>
          </div>

          {/* FOOTER */}

          <div className="flex shrink-0 flex-col-reverse gap-2 border-t bg-brand-bg px-5 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeModal}
              disabled={saving}
              className="rounded-lg border border-brand-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-brand-card disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentEditModal;
