"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
  UserRound,
  FileText,
  Globe,
  Link2,
  Image as ImageIcon,
} from "lucide-react";

import useAssets from "@/API/useAssets";
import {
  CV_SECTIONS,
  DEFAULT_VARIANT_TOTAL,
  EMPTY_ARRAY,
  HANDLE_STYLES,
  INPUT,
  LABEL,
  PERSONAL_INFO_FIELDS,
  buildCleanCvData,
  buildStyledHandle,
  cleanHandleInput,
  finalizeHandle,
  getImageUrl,
  normalizeCVData,
  normalizeVisibilityValue,
  resolveOrgToken,
  resolveRoleToken,
  shortSeedTag,
} from "./cvFormConfig";

const VariantStepper = ({ value = 1, total = 1, onChange, disabled = false }) => {
  if (total <= 1) return null;
  const current = Math.min(Math.max(Number(value) || 1, 1), total);
  const go = (delta) => {
    const next = ((current - 1 + delta + total) % total) + 1;
    onChange(next);
  };
  return (
    <div className="inline-flex items-center gap-1 rounded-lg border border-brand-border bg-brand-bg px-1 py-0.5">
      <button type="button" disabled={disabled} onClick={() => go(-1)} className="flex h-6 w-6 items-center justify-center rounded-md text-brand-muted hover:bg-brand-card disabled:opacity-40">‹</button>
      <span className="min-w-8 text-center text-[11px] font-semibold text-foreground">{current}/{total}</span>
      <button type="button" disabled={disabled} onClick={() => go(1)} className="flex h-6 w-6 items-center justify-center rounded-md text-brand-muted hover:bg-brand-card disabled:opacity-40">›</button>
    </div>
  );
};

const TextField = ({ label, name, value, onChange, placeholder, type = "text", required = false, multiline = false, rows = 4, disabled = false, className = "" }) => {
  const id = useId();
  const Component = multiline ? "textarea" : "input";
  return (
    <div className={className}>
      <label htmlFor={id} className={LABEL}>{label}{required && <span className="ml-1 text-red-500">*</span>}</label>
      <Component id={id} name={name} type={multiline ? undefined : type} value={value ?? ""} rows={multiline ? rows : undefined} required={required} disabled={disabled} placeholder={placeholder || `Enter ${label.toLowerCase()}`} onChange={(event) => onChange(name, event.target.value)} className={INPUT} />
    </div>
  );
};

const SelectField = ({ label, name, value, onChange, options = EMPTY_ARRAY, disabled = false, className = "" }) => {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className={LABEL}>{label}</label>
      <select id={id} value={value ?? ""} disabled={disabled} onChange={(event) => onChange(name, event.target.value)} className={INPUT}>
        <option value="">Select {label.toLowerCase()}</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </div>
  );
};

// Custom File Uploader for repeatable sections
const SectionImageUploader = ({ label, name, value, onChange, disabled = false, className = "" }) => {
  const id = useId();
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!value || typeof value === "string") {
      setPreviewUrl("");
      return;
    }
    if (value instanceof File) {
      const url = URL.createObjectURL(value);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [value]);

  // Fallback to the string URL (if it's already uploaded) or the local file preview
  const preview = previewUrl || (typeof value === "string" ? value : "");

  return (
    <div className={className}>
      <label htmlFor={id} className={LABEL}>{label}</label>
      <div className="flex items-center gap-3">
        {preview ? (
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-brand-border bg-brand-bg">
            <img src={preview} alt={label} className="h-full w-full object-cover" />
          </div>
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-dashed border-brand-border bg-brand-bg text-brand-muted">
            <ImageIcon size={16} />
          </div>
        )}
        <div className="flex-1">
          <label className={`inline-flex items-center gap-2 rounded-lg border border-brand-border bg-brand-card px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-brand-bg ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}>
            <Upload size={14} />
            {value ? "Change Image" : "Upload Image"}
            <input id={id} type="file" accept="image/*" className="sr-only" disabled={disabled} onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onChange(name, file);
              e.target.value = "";
            }} />
          </label>
          {value && (
            <button type="button" onClick={() => onChange(name, "")} className="ml-2 text-xs font-medium text-red-600 hover:underline">Remove</button>
          )}
        </div>
      </div>
    </div>
  );
};

const RepeatableSection = ({ title, description, icon: Icon, items = EMPTY_ARRAY, fields = EMPTY_ARRAY, createItem, onChange, disabled = false, addLabel, variantTotal = 1, variantValue = 1, onVariantChange }) => {
  const updateItem = (index, name, value) => { onChange(items.map((item, i) => i === index ? { ...item, [name]: value } : item)); };
  const addItem = () => { if (!disabled) onChange([...items, createItem()]); };
  const removeItem = (index) => { if (!disabled) onChange(items.filter((_, i) => i !== index)); };

  return (
    <section className="overflow-hidden rounded-2xl border border-brand-border bg-brand-card">
      <div className="flex items-start gap-3 border-b border-brand-border px-5 py-4 sm:px-6">
        <div className="rounded-lg bg-brand-bg p-2 text-foreground"><Icon size={18} /></div>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold text-brand-dark">{title}</h2>
          {description && <p className="mt-1 text-xs text-brand-muted">{description}</p>}
        </div>
        <VariantStepper value={variantValue} total={variantTotal} onChange={onVariantChange} disabled={disabled} />
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        {items.length === 0 && <p className="rounded-lg border border-dashed border-brand-border bg-brand-bg px-4 py-6 text-center text-xs text-brand-muted">Nothing added yet.</p>}
        {items.map((item, index) => (
          <div key={item.id || index} className="rounded-xl border border-brand-border bg-brand-bg/70 p-4">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs font-semibold text-foreground">{title.replace(/s$/, "")} {index + 1}</p>
              <button type="button" disabled={disabled} onClick={() => removeItem(index)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"><Trash2 size={13} />Remove</button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {fields.map((field) => {
                if (field.type === "image") {
                  return <SectionImageUploader key={field.name} {...field} value={item[field.name]} disabled={disabled} onChange={(_, value) => updateItem(index, field.name, value)} />;
                }
                if (field.type === "select") {
                  return <SelectField key={field.name} {...field} value={item[field.name]} disabled={disabled} onChange={(_, value) => updateItem(index, field.name, value)} />;
                }
                return <TextField key={field.name} {...field} value={item[field.name]} disabled={disabled} onChange={(_, value) => updateItem(index, field.name, value)} />;
              })}
            </div>
          </div>
        ))}
        <button type="button" disabled={disabled} onClick={addItem} className="inline-flex items-center gap-2 rounded-lg border border-dashed border-brand-border px-3.5 py-2.5 text-xs font-semibold text-foreground hover:border-brand-muted/50 hover:bg-brand-bg"><Plus size={15} />{addLabel || `Add ${title.replace(/s$/, "")}`}</button>
      </div>
    </section>
  );
};

const ImageUpload = ({ label, currentImage, file, onChange, onRemove, disabled = false }) => {
  const id = useId();
  const [previewUrl, setPreviewUrl] = useState("");
  useEffect(() => {
    if (!file) { setPreviewUrl(""); return undefined; }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const preview = previewUrl || getImageUrl(currentImage);
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-brand-border bg-brand-bg">
        {preview ? <img src={preview} alt={label} className="h-full w-full object-cover" /> : <UserRound className="text-brand-muted/50" size={32} />}
      </div>
      <div className="space-y-2">
        <label htmlFor={id} className={`inline-flex items-center gap-2 rounded-lg border border-brand-border bg-brand-card px-3 py-2 text-xs font-semibold text-foreground ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-brand-bg"}`}><Upload size={14} />{file || currentImage ? "Change photo" : "Upload photo"}</label>
        <input id={id} type="file" accept="image/*" disabled={disabled} className="sr-only" onChange={(e) => { onChange(e.target.files?.[0] || null); e.target.value = ""; }} />
        <p className="text-[11px] text-brand-muted">Use a clear, professional headshot.</p>
        {file && <div className="flex items-center gap-2 text-xs text-brand-muted"><span className="max-w-48 truncate">{file.name}</span><button type="button" onClick={onRemove} disabled={disabled} className="text-red-600 disabled:opacity-50"><X size={14} /></button></div>}
      </div>
    </div>
  );
};

const ExistingGallery = ({ images = EMPTY_ARRAY }) => {
  const validImages = images.map((image, index) => ({ url: getImageUrl(image), key: image?.id || image?._id || `${getImageUrl(image)}-${index}` })).filter((image) => image.url);
  if (!validImages.length) return null;
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-foreground">Existing images</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {validImages.map((image) => (
          <div key={image.key} className="aspect-square overflow-hidden rounded-lg border border-brand-border bg-brand-bg"><img src={image.url} alt="CV portfolio" className="h-full w-full object-cover" /></div>
        ))}
      </div>
    </div>
  );
};

const CvForm = ({ 
  initialValues = {}, 
  assetId = null, 
  metadata = {}, 
  submitLabel, 
  cancelLabel = "Cancel", 
  onSuccess, 
  onCancel,
  onDataChange, // 🚨 Added for live preview
}) => {
  const formId = useId();
  const handleId = useId();
  const visibilityId = useId();
  const { createAsset, updateAsset, loading, error } = useAssets();

  const initialVisibility = normalizeVisibilityValue(metadata?.visibility ?? initialValues?.visibility, assetId ? "private" : "public");
  const [formData, setFormData] = useState(() => normalizeCVData(initialValues));
  const [visibility, setVisibility] = useState(initialVisibility);
  const [selectedStyle, setSelectedStyle] = useState("under_role");
  const [slug, setSlug] = useState(() => metadata?.slug || initialValues?.slug || "");
  const [slugTouched, setSlugTouched] = useState(() => Boolean(metadata?.slug || initialValues?.slug));
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [submitError, setSubmitError] = useState("");
  const submittingRef = useRef(false);
  const seededKeyRef = useRef("");

  const seedKey = `${assetId || "new"}::${metadata?.slug || initialValues?.slug || ""}`;

  useEffect(() => {
    if (seededKeyRef.current === seedKey) return;
    seededKeyRef.current = seedKey;
    const existingSlug = metadata?.slug || initialValues?.slug || "";
    setFormData(normalizeCVData(initialValues));
    setVisibility(initialVisibility);
    setSlug(existingSlug);
    setSlugTouched(Boolean(existingSlug));
    setProfilePhoto(null);
    setGalleryFiles([]);
    setSubmitError("");
  }, [seedKey, initialValues, initialVisibility, metadata?.slug]);

  // 🚨 Live Preview Sync
  useEffect(() => {
    if (typeof onDataChange === "function") {
      onDataChange(formData);
    }
  }, [formData, onDataChange]);

  const orgToken = useMemo(() => resolveOrgToken(formData, metadata), [formData, metadata]);
  const roleToken = useMemo(() => resolveRoleToken(formData), [formData]);
  const uniqueTag = useMemo(() => shortSeedTag(metadata?.ownerId || metadata?.ownerEmail || formData.email || formData.fullName), [metadata?.ownerId, metadata?.ownerEmail, formData.email, formData.fullName]);

  useEffect(() => {
    if (assetId || slugTouched) return;
    if (!formData.fullName.trim()) { setSlug(""); return; }
    setSlug(buildStyledHandle({ styleId: selectedStyle, fullName: formData.fullName, orgToken, roleToken, uniqueTag }));
  }, [assetId, slugTouched, selectedStyle, formData.fullName, orgToken, roleToken, uniqueTag]);

  const previewHandle = useMemo(() => {
    const typed = finalizeHandle(slug);
    if (typed) return typed;
    return buildStyledHandle({ styleId: selectedStyle, fullName: formData.fullName, orgToken, roleToken, uniqueTag: assetId ? "" : uniqueTag });
  }, [slug, selectedStyle, formData.fullName, orgToken, roleToken, assetId, uniqueTag]);

  const applyPresetStyle = (styleId) => {
    setSelectedStyle(styleId);
    setSlugTouched(true);
    setSlug(buildStyledHandle({ styleId, fullName: formData.fullName, orgToken, roleToken, uniqueTag: assetId ? "" : uniqueTag }));
    setSubmitError("");
  };

  const resetToAutoHandle = () => {
    setSlugTouched(false);
    setSlug(formData.fullName.trim() ? buildStyledHandle({ styleId: selectedStyle, fullName: formData.fullName, orgToken, roleToken, uniqueTag: assetId ? "" : uniqueTag }) : "");
    setSubmitError("");
  };

  const updateField = (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));
    setSubmitError("");
  };

  const updateVariant = (sectionKey, variantNumber) => {
    setFormData((current) => ({ ...current, variants: { ...(current.variants || {}), [sectionKey]: variantNumber } }));
    setSubmitError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current || loading) return;

    if (!formData.fullName.trim()) { setSubmitError("Full name is required."); return; }
    if (!formData.professionalTitle.trim()) { setSubmitError("Professional title is required."); return; }
    if (!formData.email.trim() && !formData.phone.trim()) { setSubmitError("Add at least an email address or phone number."); return; }

    submittingRef.current = true;
    setSubmitError("");

    try {
      const cleanData = buildCleanCvData(formData);
      const filesToUpload = [];
      
      for (const section of CV_SECTIONS) {
        const items = cleanData[section.key] || [];
        items.forEach((item, index) => {
          for (const field of section.fields) {
            if (field.type === "image" && item[field.name] instanceof File) {
              filesToUpload.push({
                fieldPath: `${section.key}[${index}].${field.name}`,
                file: item[field.name]
              });
              item[field.name] = ""; 
            }
          }
        });
      }

      const finalSlug = finalizeHandle(slug) || previewHandle || finalizeHandle(`${cleanData.fullName}_${uniqueTag}`);
      const payload = {
        ...metadata,
        visibility,
        ...(Array.isArray(metadata.access) ? { access: metadata.access } : {}),
        ...(finalSlug ? { slug: finalSlug } : {}),
        data: cleanData,
      };

      const body = new FormData();
      body.append("data", JSON.stringify(payload));

      if (profilePhoto) body.append("heroPortrait", profilePhoto);
      galleryFiles.forEach((file) => body.append("gallery", file));
      filesToUpload.forEach(({ fieldPath, file }) => body.append(fieldPath, file));

      const result = assetId ? await updateAsset(assetId, body) : await createAsset(body);

      if (typeof onSuccess === "function") {
        try { await onSuccess(result); } 
        catch (callbackError) { setSubmitError(`CV saved, but the next step failed: ${callbackError?.message || "Unknown error"}`); }
      }
    } catch (err) {
      setSubmitError(err?.response?.data?.error || err?.message || "Something went wrong while saving the CV.");
    } finally {
      submittingRef.current = false;
    }
  };

  const shownError = submitError || error?.response?.data?.error || error?.message || "";

  return (
    <form id={formId} onSubmit={handleSubmit} className="w-full space-y-6">
      {shownError && <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-700"><AlertCircle size={16} className="mt-0.5 shrink-0" /><span>{shownError}</span></div>}

      <section className="overflow-hidden rounded-2xl border border-brand-border bg-brand-card">
        <div className="flex items-center gap-3 border-b border-brand-border px-5 py-4 sm:px-6">
          <div className="rounded-lg bg-brand-bg p-2 text-foreground"><UserRound size={18} /></div>
          <div className="min-w-0 flex-1"><h2 className="text-sm font-bold text-brand-dark">Personal Information</h2><p className="mt-1 text-xs text-brand-muted">Your identity, organization, and professional contact details.</p></div>
          <VariantStepper value={formData.variants?.hero} total={DEFAULT_VARIANT_TOTAL} onChange={(val) => updateVariant("hero", val)} disabled={loading} />
        </div>
        <div className="space-y-5 p-5 sm:p-6">
          <ImageUpload label="Profile photo" currentImage={formData.media?.heroPortrait} file={profilePhoto} onChange={setProfilePhoto} onRemove={() => setProfilePhoto(null)} disabled={loading} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PERSONAL_INFO_FIELDS.map((field) => <TextField key={field.name} {...field} value={formData[field.name]} onChange={updateField} disabled={loading} />)}
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-brand-border bg-brand-card">
        <div className="flex items-center gap-3 border-b border-brand-border px-5 py-4 sm:px-6">
          <div className="rounded-lg bg-brand-bg p-2 text-foreground"><FileText size={18} /></div>
          <div className="min-w-0 flex-1"><h2 className="text-sm font-bold text-brand-dark">Professional Summary</h2><p className="mt-1 text-xs text-brand-muted">A short introduction highlighting your experience and strengths.</p></div>
          <VariantStepper value={formData.variants?.about} total={DEFAULT_VARIANT_TOTAL} onChange={(val) => updateVariant("about", val)} disabled={loading} />
        </div>
        <div className="p-5 sm:p-6">
          <TextField label="About you" name="professionalSummary" value={formData.professionalSummary} onChange={updateField} multiline rows={6} placeholder="Write a concise professional summary..." disabled={loading} />
        </div>
      </section>

      {CV_SECTIONS.map((section) => (
        <RepeatableSection key={section.key} title={section.title} description={section.description} icon={section.icon} items={formData[section.key]} fields={section.fields} createItem={section.createItem} addLabel={section.addLabel} disabled={loading} onChange={(items) => updateField(section.key, items)} variantTotal={DEFAULT_VARIANT_TOTAL} variantValue={formData.variants?.[section.key]} onVariantChange={(val) => updateVariant(section.key, val)} />
      ))}

      <section className="overflow-hidden rounded-2xl border border-brand-border bg-brand-card">
        <div className="flex items-center gap-3 border-b border-brand-border px-5 py-4 sm:px-6">
          <div className="rounded-lg bg-brand-bg p-2 text-foreground"><Upload size={18} /></div>
          <div className="min-w-0 flex-1"><h2 className="text-sm font-bold text-brand-dark">Additional Images</h2><p className="mt-1 text-xs text-brand-muted">Optional images for your CV portfolio.</p></div>
          <VariantStepper value={formData.variants?.gallery} total={DEFAULT_VARIANT_TOTAL} onChange={(val) => updateVariant("gallery", val)} disabled={loading} />
        </div>
        <div className="space-y-4 p-5 sm:p-6">
          <ExistingGallery images={formData.media?.gallery || []} />
          <label className={`inline-flex items-center gap-2 rounded-lg border border-brand-border px-3 py-2 text-xs font-semibold text-foreground ${loading ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-brand-bg"}`}><Plus size={14} />Add images<input type="file" accept="image/*" multiple disabled={loading} className="sr-only" onChange={(e) => { setGalleryFiles((c) => [...c, ...Array.from(e.target.files || [])]); e.target.value = ""; }} /></label>
          {galleryFiles.length > 0 && <div className="space-y-2"><p className="text-xs font-semibold text-foreground">New images</p>{galleryFiles.map((file, i) => <div key={i} className="flex items-center justify-between rounded-lg border border-brand-border px-3 py-2 text-xs"><span className="truncate">{file.name}</span><button type="button" onClick={() => setGalleryFiles((c) => c.filter((_, idx) => idx !== i))} disabled={loading} className="ml-3 text-red-600"><X size={14} /></button></div>)}</div>}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-brand-border bg-brand-card">
        <div className="flex items-center gap-3 border-b border-brand-border px-5 py-4 sm:px-6">
          <div className="rounded-lg bg-brand-bg p-2 text-foreground"><Link2 size={18} /></div>
          <div><h2 className="text-sm font-bold text-brand-dark">Your Portfolio Link</h2><p className="mt-1 text-xs text-brand-muted">Built automatically from your name, role, and organization. Change it if you want.</p></div>
        </div>
        <div className="space-y-3.5 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={handleId} className="text-xs font-semibold text-foreground">Handle</label>
            <div className="flex flex-wrap items-center gap-1.5">
              {HANDLE_STYLES.map((preset) => <button key={preset.id} type="button" disabled={loading} onClick={() => applyPresetStyle(preset.id)} className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${selectedStyle === preset.id ? "border-brand-dark bg-brand-dark text-white" : "border-brand-border bg-brand-card text-foreground hover:border-brand-muted/50 hover:bg-brand-bg"}`}>{preset.label}</button>)}
              {slugTouched && !assetId && <button type="button" disabled={loading} onClick={resetToAutoHandle} className="rounded-md px-2 py-1 text-[11px] font-medium text-brand-muted underline hover:text-foreground">Auto</button>}
            </div>
          </div>
          <input id={handleId} type="text" value={slug} disabled={loading} placeholder="ahmed_nashif@ucep" onChange={(e) => { setSlugTouched(true); setSlug(cleanHandleInput(e.target.value)); setSubmitError(""); }} onBlur={() => setSlug((p) => finalizeHandle(p))} className={INPUT} />
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-brand-border bg-brand-bg px-3.5 py-2.5 text-xs"><span className="text-brand-muted">How your page link will look:</span><code className="font-mono font-semibold text-brand-dark">/checkmycv/{previewHandle || "your_handle"}</code></div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-brand-border bg-brand-card">
        <div className="flex items-center gap-3 border-b border-brand-border px-5 py-4 sm:px-6">
          <div className="rounded-lg bg-brand-bg p-2 text-foreground"><Globe size={18} /></div>
          <div><h2 className="text-sm font-bold text-brand-dark">Read Visibility</h2><p className="mt-1 text-xs text-brand-muted">Choose whether visitors can view this CV without signing in.</p></div>
        </div>
        <div className="p-5 sm:p-6">
          <label htmlFor={visibilityId} className={LABEL}>Visibility</label>
          <select id={visibilityId} value={visibility} disabled={loading} onChange={(e) => setVisibility(normalizeVisibilityValue(e.target.value))} className={INPUT}>
            <option value="public">Public (anyone can read without sign-in)</option>
            <option value="private">Private (only owner & authorized users)</option>
          </select>
        </div>
      </section>

      <div className="flex items-center justify-end gap-3 border-t border-brand-border pt-5">
        {onCancel && <button type="button" onClick={onCancel} disabled={loading} className="rounded-lg border border-brand-border bg-brand-card px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-brand-bg disabled:opacity-50">{cancelLabel}</button>}
        <button type="submit" disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-dark px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark-hover disabled:cursor-not-allowed disabled:opacity-50">{loading && <Loader2 size={14} className="animate-spin" />}{loading ? "Saving CV..." : submitLabel || (assetId ? "Update CV" : "Create My CV")}</button>
      </div>
    </form>
  );
};

export default CvForm;