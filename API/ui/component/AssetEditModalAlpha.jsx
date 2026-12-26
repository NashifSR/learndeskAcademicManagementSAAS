"use client";

import React, { useEffect } from "react";
import { X, Trash2, Save, Check, Loader2, AlertCircle, Info } from "lucide-react";

const AssetEditModalAlpha = ({
  selectedAsset,
  onClose,
  editableData,
  setEditableData,
  onUpdate,
  onDelete,
  saving,
  saveError,
  saveSuccess,
  setSaveError,
  setSaveSuccess,
  tableColumns = [],
}) => {
  // Listen for 'Escape' key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && selectedAsset && !saving) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedAsset, onClose, saving]);

  if (!selectedAsset) return null;

  const recordId = selectedAsset.id || selectedAsset._id;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="mx-auto flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-brand-card shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        Alpha
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-brand-border px-6 py-4">
          <div>
            <h3 className="text-sm font-semibold text-brand-dark">
              Edit {selectedAsset.type || "Asset"}
            </h3>
            <p className="mt-0.5 font-mono text-xs text-brand-muted">
              ID: {recordId || "—"}
            </p>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="rounded-lg p-1.5 text-brand-muted hover:bg-brand-bg hover:text-foreground disabled:opacity-50 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-auto p-6 space-y-4">
          {/* Schema Helper Guidance */}
          {tableColumns.length > 0 && (
            <div className="rounded-lg border border-brand-primary/25 bg-brand-primary/10/50 p-3 text-xs text-blue-900">
              <div className="flex items-center gap-1.5 font-semibold mb-1.5">
                <Info size={14} className="text-brand-primary shrink-0" />
                <span>Valid Schema Keys for this type:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tableColumns.map((col) => (
                  <span
                    key={col.key}
                    className="inline-flex items-center gap-1 rounded bg-brand-card px-2 py-0.5 font-mono text-[11px] font-medium text-brand-primary border border-brand-primary/25 shadow-2xs"
                  >
                    <span className="text-brand-primary">{col.key}</span>
                    <span className="text-brand-muted font-sans">({col.label})</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-foreground">
              Data JSON Editor
            </label>
            <span className="text-[11px] font-mono text-brand-muted">
              JSON Syntax
            </span>
          </div>

          <textarea
            value={editableData}
            onChange={(e) => {
              setEditableData(e.target.value);
              if (saveError) setSaveError(null);
              if (saveSuccess) setSaveSuccess(false);
            }}
            spellCheck={false}
            disabled={saving}
            className="min-h-[360px] w-full resize-y rounded-lg border border-brand-border bg-brand-card p-4 font-mono text-xs leading-relaxed text-brand-dark shadow-inner outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
          />

          {/* Validation or API Error Banner */}
          {saveError && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-500 mt-0.5" />
              <span>{saveError}</span>
            </div>
          )}
        </div>

        {/* Save Success Banner */}
        {saveSuccess && (
          <div className="flex items-center gap-2 border-t border-emerald-100 bg-emerald-50 px-6 py-2.5 text-xs text-emerald-700">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-200">
              <Check size={11} className="text-emerald-800" />
            </span>
            <span>Asset data saved successfully.</span>
          </div>
        )}

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-brand-border bg-brand-bg/50 px-6 py-3.5">
          <button
            type="button"
            disabled={saving}
            onClick={(e) => onDelete(recordId, e)}
            className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50 cursor-pointer"
          >
            <Trash2 size={14} />
            <span>Delete Asset</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-lg border border-brand-border bg-brand-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-brand-bg disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={onUpdate}
              className="flex items-center justify-center gap-2 rounded-lg bg-brand-dark px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-dark-hover disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {saving ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Save size={14} />
              )}
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
({
  selectedAsset,
  onClose,
  editableData,
  setEditableData,
  onUpdate,
  onDelete,
  saving,
  saveError,
  saveSuccess,
  setSaveError,
  setSaveSuccess,
}) => {
  // Local form state mapped to structured ISP data fields
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    nationalId: "",
    street: "",
    area: "",
    district: "",
    packageId: "pkg_01",
    connectionType: "PPPoE",
    username: "",
    ipAddress: "",
    macAddress: "",
    status: "active",
  });

  // When selectedAsset changes, safely parse and populate form fields from pre-existing data
  useEffect(() => {
    if (!selectedAsset) return;

    try {
      const d = typeof selectedAsset.data === "string" 
        ? JSON.parse(selectedAsset.data) 
        : (selectedAsset.data || {});

      const personal = d.client?.personalInfo || {};
      const address = d.client?.installationAddress || {};
      const sub = d.client?.subscription || {};

      setFormData({
        fullName: personal.fullName || "",
        email: personal.email || "",
        phone: personal.phone || "",
        nationalId: personal.nationalId || "",
        street: address.street || "",
        area: address.area || "",
        district: address.district || "",
        packageId: sub.packageId || d.package?.packageId || "pkg_01",
        connectionType: sub.connectionType || "PPPoE",
        username: sub.username || "",
        ipAddress: sub.ipAddress || "",
        macAddress: sub.macAddress || "",
        status: sub.status || "active",
      });
    } catch (err) {
      console.error("Failed to parse pre-existing asset data:", err);
    }
  }, [selectedAsset]);

  // Whenever local form fields change, sync them back into editableData (JSON string) for parent component compatibility
  useEffect(() => {
    if (!selectedAsset) return;

    const existingData = typeof selectedAsset.data === "string" 
      ? JSON.parse(selectedAsset.data || "{}") 
      : (selectedAsset.data || {});

    const updatedPayload = {
      ...existingData,
      client: {
        ...(existingData.client || {}),
        personalInfo: {
          ...(existingData.client?.personalInfo || {}),
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          nationalId: formData.nationalId,
        },
        installationAddress: {
          ...(existingData.client?.installationAddress || {}),
          street: formData.street,
          area: formData.area,
          district: formData.district,
        },
        subscription: {
          ...(existingData.client?.subscription || {}),
          packageId: formData.packageId,
          connectionType: formData.connectionType,
          username: formData.username,
          ipAddress: formData.ipAddress,
          macAddress: formData.macAddress,
          status: formData.status,
        },
      },
      package: {
        ...(existingData.package || {}),
        packageId: formData.packageId,
        packageName: formData.packageId === "pkg_01" ? "10 Mbps Unlimited" : formData.packageId === "pkg_02" ? "20 Mbps Fiber" : "50 Mbps Enterprise",
        speedMbps: formData.packageId === "pkg_01" ? 10 : formData.packageId === "pkg_02" ? 20 : 50,
        priceBdt: formData.packageId === "pkg_01" ? 1000 : formData.packageId === "pkg_02" ? 1500 : 3000,
      }
    };

    setEditableData(JSON.stringify(updatedPayload, null, 2));
  }, [formData, selectedAsset, setEditableData]);

  // Listen for 'Escape' key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && selectedAsset && !saving) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedAsset, onClose, saving]);

  if (!selectedAsset) return null;

  const recordId = selectedAsset.id || selectedAsset._id;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (saveError) setSaveError(null);
    if (saveSuccess) setSaveSuccess(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      alpha
      <div
        className="mx-auto flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-brand-card shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-brand-border px-6 py-4">
          <div>
            <h3 className="text-sm font-semibold text-brand-dark">
             Edit Client Record ({selectedAsset.type || "Consumer"})
            </h3>
            <p className="mt-0.5 font-mono text-xs text-brand-muted">
              ID: {recordId || "—"}
            </p>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="rounded-lg p-1.5 text-brand-muted hover:bg-brand-bg hover:text-foreground disabled:opacity-50 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body: Structured Form UI */}
        <div className="flex-1 overflow-auto p-6 space-y-6">
          {/* Section 1: Personal Info */}
          <div>
            <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider text-brand-muted">
              <User size={14} className="text-brand-muted" />
              <span>Personal Information</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-xs text-brand-dark outline-none focus:border-brand-dark focus:ring-1 focus:ring-brand-dark disabled:opacity-60"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-xs text-brand-dark outline-none focus:border-brand-dark focus:ring-1 focus:ring-brand-dark disabled:opacity-60"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-xs text-brand-dark outline-none focus:border-brand-dark focus:ring-1 focus:ring-brand-dark disabled:opacity-60"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">National ID</label>
                <input
                  type="text"
                  name="nationalId"
                  value={formData.nationalId}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-xs text-brand-dark outline-none focus:border-brand-dark focus:ring-1 focus:ring-brand-dark disabled:opacity-60"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Installation Address */}
          <div>
            <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider text-brand-muted">
              <MapPin size={14} className="text-brand-muted" />
              <span>Installation Address</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-3">
                <label className="block text-xs font-medium text-foreground mb-1">Street Address</label>
                <input
                  type="text"
                  name="street"
                  value={formData.street}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-xs text-brand-dark outline-none focus:border-brand-dark focus:ring-1 focus:ring-brand-dark disabled:opacity-60"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Area / Neighborhood</label>
                <input
                  type="text"
                  name="area"
                  value={formData.area}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-xs text-brand-dark outline-none focus:border-brand-dark focus:ring-1 focus:ring-brand-dark disabled:opacity-60"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-foreground mb-1">District / City</label>
                <input
                  type="text"
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-xs text-brand-dark outline-none focus:border-brand-dark focus:ring-1 focus:ring-brand-dark disabled:opacity-60"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Subscription & Network */}
          <div>
            <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider text-brand-muted">
              <Wifi size={14} className="text-brand-muted" />
              <span>Subscription & Provisioning</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Package Plan</label>
                <select
                  name="packageId"
                  value={formData.packageId}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-xs text-brand-dark outline-none focus:border-brand-dark focus:ring-1 focus:ring-brand-dark disabled:opacity-60"
                >
                  <option value="pkg_01">10 Mbps Unlimited (BDT 1,000)</option>
                  <option value="pkg_02">20 Mbps Fiber (BDT 1,500)</option>
                  <option value="pkg_03">50 Mbps Enterprise (BDT 3,000)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Connection Type</label>
                <select
                  name="connectionType"
                  value={formData.connectionType}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-xs text-brand-dark outline-none focus:border-brand-dark focus:ring-1 focus:ring-brand-dark disabled:opacity-60"
                >
                  <option value="PPPoE">PPPoE</option>
                  <option value="Static IP">Static IP</option>
                  <option value="Hotspot">Hotspot</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-foreground mb-1">PPPoE Username</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-xs font-mono text-brand-dark outline-none focus:border-brand-dark focus:ring-1 focus:ring-brand-dark disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Assigned IP Address</label>
                <input
                  type="text"
                  name="ipAddress"
                  value={formData.ipAddress}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-xs font-mono text-brand-dark outline-none focus:border-brand-dark focus:ring-1 focus:ring-brand-dark disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-foreground mb-1">CPE MAC Address</label>
                <input
                  type="text"
                  name="macAddress"
                  value={formData.macAddress}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-xs font-mono text-brand-dark outline-none focus:border-brand-dark focus:ring-1 focus:ring-brand-dark disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Account Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-xs text-brand-dark outline-none focus:border-brand-dark focus:ring-1 focus:ring-brand-dark disabled:opacity-60 capitalize"
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="pending">Pending Installation</option>
                </select>
              </div>
            </div>
          </div>

          {/* Validation or API Error Banner */}
          {saveError && (
            <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-500 mt-0.5" />
              <span>{saveError}</span>
            </div>
          )}
        </div>

        {/* Save Success Banner */}
        {saveSuccess && (
          <div className="flex items-center gap-2 border-t border-emerald-100 bg-emerald-50 px-6 py-2.5 text-xs text-emerald-700">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-200">
              <Check size={11} className="text-emerald-800" />
            </span>
            <span>Client record updated successfully.</span>
          </div>
        )}

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-brand-border bg-brand-bg/50 px-6 py-3.5">
          <button
            type="button"
            disabled={saving}
            onClick={(e) => onDelete(recordId, e)}
            className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50 cursor-pointer"
          >
            <Trash2 size={14} />
            <span>Delete Record</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-lg border border-brand-border bg-brand-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-brand-bg disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={onUpdate}
              className="flex items-center justify-center gap-2 rounded-lg bg-brand-dark px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-dark-hover disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {saving ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Save size={14} />
              )}
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default AssetEditModalAlpha;