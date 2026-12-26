"use client";

import React, { useState, useMemo, useEffect } from "react";
import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";
import AssetManager from "@/API/ui/AssetManager";

// Static configuration fields for Client Signup Requests
const SIGNUP_REQUESTS_FORM_FIELDS = [
  {
    name: "requestId",
    label: "Request ID / Tracking Code",
    type: "text",
    required: true,
    placeholder: "e.g. REQ-2026-9901",
  },
  {
    name: "fullName",
    label: "Applicant Full Name",
    type: "text",
    required: true,
    placeholder: "e.g. Sarah Chowdhury",
  },
  {
    name: "phoneNumber",
    label: "Contact Phone Number",
    type: "text",
    required: true,
    placeholder: "e.g. 01800000000",
  },
  {
    name: "requestedPackage",
    label: "Requested ISP Package",
    type: "select",
    required: true,
    options: [
      { label: "15 Mbps Home Basic (৳800)", value: "home_15mbps" },
      { label: "30 Mbps Family Speed (৳1200)", value: "family_30mbps" },
      { label: "50 Mbps Gamer Pro (৳1800)", value: "gamer_50mbps" },
      { label: "100 Mbps Corporate Dedicated (৳5000)", value: "corp_100mbps" },
    ],
  },
  {
    name: "installationAddress",
    label: "Installation Address / Zone",
    type: "text",
    required: true,
    placeholder: "e.g. House 12, Road 4, Uttara Sector 7",
  },
  {
    name: "status",
    label: "Request Status",
    type: "select",
    required: true,
    options: [
      { label: "Pending Verification", value: "pending" },
      { label: "Survey Scheduled", value: "survey_scheduled" },
      { label: "Approved & Ready for Installation", value: "approved" },
      { label: "Rejected / Unserviceable", value: "rejected" },
    ],
  },
];

const SignupRequests = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Close modal on 'Escape' key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    if (isModalOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  // Derive table columns automatically from static fields
  const columns = useMemo(
    () => SIGNUP_REQUESTS_FORM_FIELDS.map((field) => ({ key: field.name, label: field.label })),
    []
  );

  return (
    <div className="page-container mx-auto max-w-7xl space-y-6 bg-brand-bg min-h-screen">
      {/* 1. Page Header with Action Button */}
      <div className="card page-header mb-0">
        <div>
          <h1 className="page-title">
            New Client Signup Requests
          </h1>
          <p className="page-description">
            Review online registration leads, schedule feasibility surveys, and approve subscriber onboarding.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn btn-primary shrink-0"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Add Manual Signup Lead
        </button>
      </div>

      {/* 2. Main List Container */}
      <div className="card">
        <AssetManager
          type="signupRequests"
          title="Pending & Processed Signup Applications"
          tableColumns={columns}
        />
      </div>

      {/* 3. Modal Popup */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/40 backdrop-blur-sm"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="relative w-full max-w-2xl bg-brand-card rounded-xl shadow-xl border border-brand-border overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-brand-border bg-brand-bg">
              <h3 id="modal-title" className="text-lg font-semibold text-brand-dark">
                Register Signup Lead
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-brand-muted hover:text-brand-muted rounded-lg transition-colors cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 max-h-[80vh] overflow-y-auto">
              <UniversalDataCollectionTemplate
                title=""
                description="Manually record a new customer connection request and requested package tier."
                type="signupRequests"
                business="isp"
                fields={SIGNUP_REQUESTS_FORM_FIELDS}
                onSuccess={() => setIsModalOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SignupRequests;