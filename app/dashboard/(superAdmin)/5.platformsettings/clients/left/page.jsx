"use client";

import React, { useState, useMemo, useEffect } from "react";
import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";
import AssetManager from "@/API/ui/AssetManager";

// Static configuration fields for Disconnected / Left Clients
const LEFT_CLIENTS_FORM_FIELDS = [
  {
    name: "clientId",
    label: "Client ID / Account No",
    type: "text",
    required: true,
    placeholder: "e.g. CLI-9021",
  },
  {
    name: "clientName",
    label: "Subscriber Name",
    type: "text",
    required: true,
    placeholder: "e.g. Rahim Chowdhury",
  },
  {
    name: "disconnectionDate",
    label: "Disconnection Date",
    type: "text",
    required: true,
    placeholder: "e.g. 2026-10-01",
  },
  {
    name: "reason",
    label: "Disconnection Reason",
    type: "select",
    required: true,
    options: [
      { label: "Relocated / Shifted Location", value: "relocated" },
      { label: "Switched to Competitor", value: "competitor" },
      { label: "Non-Payment / Defaulted", value: "non_payment" },
      { label: "Service Quality Issue", value: "quality_issue" },
      { label: "Temporary Suspension Request", value: "temp_suspension" },
    ],
  },
  {
    name: "onuReturned",
    label: "ONU / Equipment Returned",
    type: "select",
    required: true,
    options: [
      { label: "Yes (Returned to Inventory)", value: "returned" },
      { label: "No (Pending Retrieval)", value: "pending" },
      { label: "Unrecoverable / Lost", value: "lost" },
    ],
  },
  {
    name: "outstandingBalance",
    label: "Unpaid Dues (BDT)",
    type: "text",
    required: true,
    placeholder: "e.g. 0 or 1200",
  },
];

const Left = () => {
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
    () => LEFT_CLIENTS_FORM_FIELDS.map((field) => ({ key: field.name, label: field.label })),
    []
  );

  return (
    <div className="page-container mx-auto max-w-7xl space-y-6 bg-brand-bg min-h-screen">
      {/* 1. Page Header with Action Button */}
      <div className="card page-header mb-0">
        <div>
          <h1 className="page-title">
            Disconnected & Churned Clients
          </h1>
          <p className="page-description">
            Maintain records of former subscribers, disconnection reasons, hardware recovery, and pending debt collection.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn btn-primary shrink-0"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Record Disconnected Client
        </button>
      </div>

      {/* 2. Main List Container */}
      <div className="card">
        <AssetManager
          type="leftClients"
          title="Inactive Subscriber Directory"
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
                Log Disconnected Client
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
                description="Record churn details, hardware collection status, and remaining uncollected balance."
                type="leftClients"
                business="isp"
                fields={LEFT_CLIENTS_FORM_FIELDS}
                onSuccess={() => setIsModalOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Left;