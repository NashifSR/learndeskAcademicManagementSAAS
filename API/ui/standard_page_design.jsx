"use client";

import React, { useState, useMemo, useEffect } from "react";
import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";
import AssetManager from "@/API/ui/AssetManager";
import { BookOpen, Plus, X } from "lucide-react";

const COURSE_FORM_FIELDS = [
  {
    name: "title",
    label: "Course Title",
    type: "text",
    required: true,
    placeholder: "e.g. Full-Stack Web Development, Certified Electrician",
  },
  {
    name: "code",
    label: "Course Code",
    type: "text",
    required: true,
    placeholder: "e.g. FSWD-101, ELEC-201",
  },
  {
    name: "category",
    label: "Subject / Category",
    type: "select",
    required: true,
    options: [
      { label: "Technical & Vocational", value: "Technical & Vocational" },
      { label: "Computer Science & IT", value: "Computer Science & IT" },
      { label: "Business & Management", value: "Business & Management" },
      { label: "Language & Communication", value: "Language & Communication" },
      { label: "General Science & Math", value: "General Science & Math" },
    ],
  },
  {
    name: "instructor",
    label: "Lead Teacher / Instructor",
    type: "text",
    required: false,
    placeholder: "e.g. Engr. Tanvir Ahmed",
  },
  {
    name: "durationHours",
    label: "Estimated Duration (Hours)",
    type: "number",
    required: false,
    placeholder: "e.g. 60",
  },
  {
    name: "price",
    label: "Course Fee / Tuition (BDT)",
    type: "number",
    required: false,
    placeholder: "e.g. 5000",
  },
  {
    name: "status",
    label: "Course Status",
    type: "select",
    required: true,
    options: [
      { label: "Published (Active)", value: "published" },
      { label: "Draft", value: "draft" },
      { label: "Archived", value: "archived" },
    ],
  },
  {
    name: "description",
    label: "Course Overview & Objectives",
    type: "textarea",
    required: false,
    placeholder: "Summarize learning objectives, target audience, and syllabus outline...",
  },
];

const CoursesPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    if (isModalOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  const columns = useMemo(
    () => [
      { key: "code", label: "Code" },
      { key: "title", label: "Course Title" },
      { key: "category", label: "Category" },
      { key: "instructor", label: "Instructor" },
      { key: "status", label: "Status" },
    ],
    []
  );

  return (
    <div className="page-container mx-auto max-w-7xl space-y-6 bg-brand-bg min-h-screen">
      {/* Page Header */}
      <div className="card page-header mb-0">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-dark text-white shadow-sm">
            <BookOpen size={20} />
          </div>
          <div>
            <h1 className="page-title">
              Courses & Learning Content
            </h1>
            <p className="page-description">
              Manage training curriculums, lesson modules, instructors, and student course access.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="btn btn-primary shrink-0"
        >
          <Plus size={15} />
          <span>Create New Course</span>
        </button>
      </div>

      {/* Main Table View */}
      <div className="card">
        <AssetManager
          type="course"
          title="Published & Draft Courses"
          tableColumns={columns}
          TableComponent="alpha"
          ModalComponent="alpha"
        />
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/40 backdrop-blur-sm"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-brand-card rounded-2xl shadow-2xl border border-brand-border overflow-hidden"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-brand-border bg-brand-bg/50">
              <h3 className="text-base font-bold text-brand-dark">
                Register New Training Course
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-brand-muted hover:text-brand-muted rounded-lg transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 max-h-[80vh] overflow-y-auto">
              <UniversalDataCollectionTemplate
                title=""
                description="Define syllabus details, category, estimated hours, and pricing for this course."
                type="course"
                business="lms"
                fields={COURSE_FORM_FIELDS}
                onSuccessCallback={() => setIsModalOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoursesPage;
