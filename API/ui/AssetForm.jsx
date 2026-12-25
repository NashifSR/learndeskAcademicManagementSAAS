"use client";

import {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Loader2,
  Upload,
  FileText,
  X,
  AlertCircle,
  Image as ImageIcon,
  Plus,
  Trash2,
} from "lucide-react";

import useAssets from "@/API/useAssets";

const EMPTY_OBJECT = Object.freeze({});
const EMPTY_ARRAY = Object.freeze([]);
const ARRAY_FIELD_TYPES = new Set(["multiselect", "tags", "repeater"]);
const TOGGLE_TYPES = new Set(["checkbox", "switch"]);
const NUMERIC_TYPES = new Set(["number", "range"]);

const INPUT_CLASSES =
  "w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 shadow-sm outline-none transition focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-500";
const LABEL_CLASSES = "block text-xs font-semibold text-zinc-700";
const DROPZONE_CLASSES =
  "relative flex min-h-[100px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-4 text-center hover:bg-zinc-100 focus-within:ring-2 focus-within:ring-zinc-400";

// ============================================================
// HELPERS
// ============================================================

const getPathValue = (obj, path) =>
  !obj || !path
    ? undefined
    : path.split(".").reduce((cur, key) => cur?.[key], obj);

const coerceNumber = (type, val) =>
  type === "number" && val !== "" ? Number(val) : val;

const getInitialValues = (fields, initialValues) => {
  const values = {};
  for (const field of fields) {
    const fallback = ARRAY_FIELD_TYPES.has(field.type)
      ? []
      : TOGGLE_TYPES.has(field.type)
        ? false
        : "";
    const raw =
      initialValues?.[field.name] ?? field.defaultValue ?? field.value ?? fallback;
    values[field.name] = coerceNumber(field.type, raw);
  }
  return values;
};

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

const normalizeOptions = (options = EMPTY_ARRAY) =>
  options.map((opt) =>
    opt && typeof opt === "object" && !Array.isArray(opt)
      ? { label: opt.label ?? String(opt.value ?? ""), value: opt.value ?? "" }
      : { label: String(opt), value: opt }
  );

const isFieldVisible = (field, values) => {
  if (typeof field.showIf === "function") return Boolean(field.showIf(values));
  if (!field.dependsOn) return true;

  const dep = values[field.dependsOn];
  if (field.equals !== undefined) return dep === field.equals;
  if (field.notEquals !== undefined) return dep !== field.notEquals;
  if (field.isTruthy) return Boolean(dep);
  return true;
};

const fieldsSignature = (list) =>
  list.map((f) => `${f.name}:${f.type || "text"}`).join("|");

const getErrorMessage = (err) =>
  err?.response?.data?.error || err?.message || "Something went wrong while saving.";

const matchesPattern = (pattern, value) => {
  try {
    return new RegExp(`^(?:${pattern})$`).test(value);
  } catch {
    return true;
  }
};

const validateField = (field, value, formData, files) => {
  if (field.required) {
    const empty =
      value === "" ||
      value === null ||
      value === undefined ||
      (Array.isArray(value) && value.length === 0);
    if (empty && !files[field.name]?.length) {
      return `${field.label} is required.`;
    }
  }

  if (typeof value === "number") {
    if (field.min !== undefined && value < field.min) {
      return `${field.label} must be at least ${field.min}.`;
    }
    if (field.max !== undefined && value > field.max) {
      return `${field.label} must not exceed ${field.max}.`;
    }
  }

  if (typeof value === "string") {
    if (field.minLength && value.length < field.minLength) {
      return `${field.label} must contain at least ${field.minLength} characters.`;
    }
    if (field.maxLength && value.length > field.maxLength) {
      return `${field.label} must not exceed ${field.maxLength} characters.`;
    }
    if (field.pattern && value !== "" && !matchesPattern(field.pattern, value)) {
      return field.patternMessage || `${field.label} has an invalid format.`;
    }
  }

  return typeof field.validate === "function"
    ? field.validate(value, formData)
    : null;
};

const useUpdateEffect = (effect, deps) => {
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return undefined;
    }
    return effect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
};

// ============================================================
// SUB-COMPONENTS
// ============================================================

const ImagePreview = ({ file, value, label }) => {
  const existingUrl = getImageUrl(value);
  const [failedSrc, setFailedSrc] = useState("");

  const objectUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : ""),
    [file]
  );

  useEffect(() => {
    if (!objectUrl) return undefined;
    return () => URL.revokeObjectURL(objectUrl);
  }, [objectUrl]);

  const src = objectUrl || existingUrl;
  if (!src || failedSrc === src) {
    return (
      <div className="flex h-36 w-36 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 text-zinc-400">
        <ImageIcon size={28} aria-hidden="true" />
        <span className="mt-2 text-[11px]">
          {failedSrc === src ? "Unable to display image" : "No image selected"}
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="h-36 w-36 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
        <img
          src={src}
          alt={label || "Image preview"}
          className="h-full w-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      </div>
      <p className="max-w-36 truncate text-center text-[10px] text-zinc-500">
        {file ? "New image preview" : "Current image"}
      </p>
    </div>
  );
};

const Toggle = ({ id, variant, checked, disabled, required, text, onChange }) => {
  if (variant === "switch") {
    return (
      <label className="flex cursor-pointer items-center gap-3">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span className="relative h-6 w-11 rounded-full bg-zinc-300 transition after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition after:content-[''] peer-checked:bg-zinc-900 peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-zinc-400" />
        <span className="text-sm text-zinc-700">{text}</span>
      </label>
    );
  }

  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-zinc-700">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        required={required}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-zinc-300"
      />
      <span>{text}</span>
    </label>
  );
};

const RelationField = ({ id, field, value, disabled, onChange }) => {
  const relation = field.relation || EMPTY_OBJECT;
  const {
    assetType,
    labelField = "data.name",
    valueField = "id",
    filters = EMPTY_OBJECT,
    sort = EMPTY_OBJECT,
    filterRecord,
  } = relation;

  const { assets: fetched, loading, error } = useAssets({
    type: assetType || "all",
    filters,
    sort,
  });

  const assets = fetched ?? EMPTY_ARRAY;

  const options = useMemo(
    () =>
      assets
        .filter((asset) =>
          typeof filterRecord === "function" ? filterRecord(asset) : true
        )
        .map((asset) => ({
          value: getPathValue(asset, valueField),
          label: getPathValue(asset, labelField),
        }))
        .filter((o) => o.value != null && o.label != null),
    [assets, valueField, labelField, filterRecord]
  );

  return (
    <div className="space-y-1.5">
      <select
        id={id}
        value={value ?? ""}
        disabled={disabled || loading}
        required={field.required}
        onChange={(e) => {
          const selected = e.target.value;
          if (!selected) return onChange("", null);
          const match =
            assets.find(
              (a) => String(getPathValue(a, valueField)) === String(selected)
            ) || null;
          onChange(selected, match);
        }}
        className={INPUT_CLASSES}
      >
        <option value="">
          {loading ? "Loading options..." : `Select ${field.label}`}
        </option>
        {options.map((o) => (
          <option key={String(o.value)} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-red-600">Unable to load related records.</p>}
      {!loading && !error && options.length === 0 && (
        <p className="text-xs text-amber-600">No available records found.</p>
      )}
    </div>
  );
};

const RepeaterField = ({ id, labelId, field, value, disabled, onChange }) => {
  const items = Array.isArray(value) ? value : EMPTY_ARRAY;
  const subFields = field.fields || EMPTY_ARRAY;
  const itemLabel = field.itemLabel || "Item";

  const updateItem = (idx, name, nextVal) =>
    onChange(
      items.map((item, i) => (i === idx ? { ...item, [name]: nextVal } : item))
    );

  const addItem = () => {
    const row = {};
    for (const sub of subFields) {
      row[sub.name] =
        sub.defaultValue ?? (TOGGLE_TYPES.has(sub.type) ? false : "");
    }
    onChange([...items, row]);
  };

  const removeItem = (idx) => onChange(items.filter((_, i) => i !== idx));

  return (
    <div role="group" aria-labelledby={labelId} className="space-y-3">
      {items.map((item, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-zinc-200 bg-zinc-50 p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-700">
              {itemLabel} {idx + 1}
            </span>
            <button
              type="button"
              disabled={disabled}
              onClick={() => removeItem(idx)}
              aria-label={`Remove ${itemLabel} ${idx + 1}`}
              className="rounded p-1 text-red-500 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              <Trash2 size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {subFields.map((sub) => {
              const subId = `${id}-${idx}-${sub.name}`;
              const subVal = item[sub.name];

              return (
                <div key={sub.name} className="space-y-1">
                  <label htmlFor={subId} className="text-xs font-medium text-zinc-600">
                    {sub.label}
                  </label>
                  {sub.type === "select" ? (
                    <select
                      id={subId}
                      value={subVal ?? ""}
                      disabled={disabled}
                      onChange={(e) => updateItem(idx, sub.name, e.target.value)}
                      className={INPUT_CLASSES}
                    >
                      <option value="">Select {sub.label}</option>
                      {normalizeOptions(sub.options).map((o) => (
                        <option key={String(o.value)} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : TOGGLE_TYPES.has(sub.type) ? (
                    <input
                      id={subId}
                      type="checkbox"
                      checked={Boolean(subVal)}
                      disabled={disabled}
                      onChange={(e) => updateItem(idx, sub.name, e.target.checked)}
                    />
                  ) : (
                    <input
                      id={subId}
                      type={sub.type || "text"}
                      value={subVal ?? ""}
                      min={sub.min}
                      max={sub.max}
                      step={sub.step}
                      disabled={disabled}
                      onChange={(e) =>
                        updateItem(
                          idx,
                          sub.name,
                          coerceNumber(sub.type, e.target.value)
                        )
                      }
                      className={INPUT_CLASSES}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <button
        type="button"
        disabled={disabled}
        onClick={addItem}
        className="flex items-center gap-2 rounded-lg border border-dashed border-zinc-300 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:opacity-50"
      >
        <Plus size={15} aria-hidden="true" />
        {field.addLabel || "Add Item"}
      </button>
    </div>
  );
};

const FileRow = ({ file, icon: Icon, onRemove, disabled }) => (
  <div className="flex items-center justify-between rounded-md border p-2 text-xs">
    <div className="flex min-w-0 items-center gap-2">
      {Icon && <Icon size={15} aria-hidden="true" />}
      <span className="truncate">{file.name}</span>
    </div>
    <button
      type="button"
      disabled={disabled}
      onClick={onRemove}
      aria-label={`Remove ${file.name}`}
    >
      <X size={15} aria-hidden="true" />
    </button>
  </div>
);

const FieldRow = memo(function FieldRow({
  field,
  id,
  value,
  selectedFiles = EMPTY_ARRAY,
  busy,
  className,
  onChange,
  onFiles,
  onRemoveFile,
  onRelationChange,
}) {
  const {
    name,
    label,
    type = "text",
    placeholder,
    required = false,
    options = EMPTY_ARRAY,
    rows = 4,
    multiple = false,
    accept,
    min,
    max,
    step,
  } = field;

  const isDisabled = Boolean(field.disabled) || busy;
  const labelId = `${id}-label`;
  const resolvedPlaceholder =
    placeholder || `Enter ${String(label || name).toLowerCase()}...`;

  const renderControl = () => {
    if (type === "image" || type === "file") {
      const isImage = type === "image";
      const selectedFile = isImage ? selectedFiles[0] || null : null;

      return (
        <div className={isImage ? "flex flex-col gap-4 sm:flex-row" : "space-y-3"}>
          {isImage && <ImagePreview file={selectedFile} value={value} label={label} />}
          <div className={isImage ? "flex-1 space-y-3" : "space-y-3"}>
            <label className={DROPZONE_CLASSES}>
              <Upload className="mb-2 h-5 w-5 text-zinc-500" aria-hidden="true" />
              <span className="text-xs font-medium text-zinc-700">
                {isImage
                  ? selectedFile
                    ? "Choose another image"
                    : "Upload image"
                  : "Click to upload"}
              </span>
              <span className="mt-1 text-[11px] text-zinc-500">
                {isImage
                  ? "Supported image formats"
                  : multiple
                    ? "Select multiple files"
                    : "Select a file"}
              </span>
              <input
                id={id}
                type="file"
                accept={accept || (isImage ? "image/*" : "*/*")}
                multiple={!isImage && multiple}
                disabled={isDisabled}
                required={
                  required &&
                  !value &&
                  (isImage ? !selectedFile : selectedFiles.length === 0)
                }
                onChange={(e) => {
                  onFiles?.(name, e.target.files, !isImage && multiple);
                  e.target.value = "";
                }}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>

            {isImage && selectedFile && (
              <FileRow
                file={selectedFile}
                disabled={isDisabled}
                onRemove={() => onRemoveFile?.(name, 0)}
              />
            )}

            {!isImage &&
              selectedFiles.map((file, i) => (
                <FileRow
                  key={`${file.name}-${file.size}-${i}`}
                  file={file}
                  icon={FileText}
                  disabled={isDisabled}
                  onRemove={() => onRemoveFile?.(name, i)}
                />
              ))}
          </div>
        </div>
      );
    }

    if (type === "relation") {
      return (
        <RelationField
          id={id}
          field={field}
          value={value}
          disabled={isDisabled}
          onChange={(val, asset) => onRelationChange?.(field, val, asset)}
        />
      );
    }

    if (type === "select" || type === "multiselect") {
      const isMulti = type === "multiselect";
      return (
        <select
          id={id}
          multiple={isMulti}
          value={isMulti ? (Array.isArray(value) ? value : EMPTY_ARRAY) : value}
          disabled={isDisabled}
          required={required}
          onChange={(e) =>
            onChange(
              name,
              isMulti
                ? Array.from(e.target.selectedOptions, (o) => o.value)
                : e.target.value,
              type
            )
          }
          className={isMulti ? `${INPUT_CLASSES} min-h-[120px]` : INPUT_CLASSES}
        >
          {!isMulti && <option value="">{placeholder || `Select ${label}`}</option>}
          {normalizeOptions(options).map((o) => (
            <option key={String(o.value)} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    }

    if (type === "radio") {
      return (
        <div role="radiogroup" aria-labelledby={labelId} className="flex flex-wrap gap-4">
          {normalizeOptions(options).map((o) => (
            <label
              key={String(o.value)}
              className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700"
            >
              <input
                type="radio"
                name={id}
                value={o.value}
                checked={String(value) === String(o.value)}
                disabled={isDisabled}
                required={required}
                onChange={() => onChange(name, o.value, type)}
              />
              {o.label}
            </label>
          ))}
        </div>
      );
    }

    if (TOGGLE_TYPES.has(type)) {
      return (
        <Toggle
          id={id}
          variant={type}
          checked={Boolean(value)}
          disabled={isDisabled}
          required={required}
          text={
            type === "switch"
              ? field.checkboxLabel || (value ? "Enabled" : "Disabled")
              : field.checkboxLabel || label
          }
          onChange={(checked) => onChange(name, checked, type)}
        />
      );
    }

    if (type === "tags") {
      const tags = Array.isArray(value) ? value : EMPTY_ARRAY;
      const commitTag = (input) => {
        const nextTag = input.value.trim();
        if (nextTag && !tags.includes(nextTag)) {
          onChange(name, [...tags, nextTag], type);
        }
        input.value = "";
      };

      return (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, i) => (
              <span
                key={`${tag}-${i}`}
                className="flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-700"
              >
                {tag}
                <button
                  type="button"
                  disabled={isDisabled}
                  aria-label={`Remove tag ${tag}`}
                  onClick={() =>
                    onChange(name, tags.filter((_, idx) => idx !== i), type)
                  }
                >
                  <X size={12} aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
          <input
            id={id}
            type="text"
            disabled={isDisabled}
            placeholder={placeholder || "Type and press Enter"}
            className={INPUT_CLASSES}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              commitTag(e.currentTarget);
            }}
            onBlur={(e) => commitTag(e.currentTarget)}
          />
        </div>
      );
    }

    if (type === "repeater") {
      return (
        <RepeaterField
          id={id}
          labelId={labelId}
          field={field}
          value={value}
          disabled={isDisabled}
          onChange={(val) => onChange(name, val, type)}
        />
      );
    }

    if (type === "textarea" || type === "json") {
      return (
        <textarea
          id={id}
          value={value}
          rows={rows}
          placeholder={resolvedPlaceholder}
          disabled={isDisabled}
          required={required}
          onChange={(e) => onChange(name, e.target.value, type)}
          className={`${INPUT_CLASSES} ${type === "json" ? "font-mono" : ""}`}
        />
      );
    }

    return (
      <input
        id={id}
        type={type === "datetime" ? "datetime-local" : type}
        value={value}
        min={min}
        max={max}
        step={step}
        minLength={field.minLength}
        maxLength={field.maxLength}
        pattern={field.pattern}
        placeholder={resolvedPlaceholder}
        disabled={isDisabled}
        required={required}
        onChange={(e) =>
          onChange(
            name,
            NUMERIC_TYPES.has(type)
              ? e.target.value === ""
                ? ""
                : Number(e.target.value)
              : e.target.value,
            type
          )
        }
        className={INPUT_CLASSES}
      />
    );
  };

  const hasOwnLabel = TOGGLE_TYPES.has(type);
  const isGroup = type === "radio" || type === "repeater";
  const labelContent = (
    <>
      {label}
      {required && (
        <span className="ml-0.5 text-red-500" aria-hidden="true">
          *
        </span>
      )}
    </>
  );

  return (
    <div className={className}>
      {!hasOwnLabel &&
        (isGroup ? (
          <span id={labelId} className={LABEL_CLASSES}>
            {labelContent}
          </span>
        ) : (
          <label htmlFor={id} className={LABEL_CLASSES}>
            {labelContent}
          </label>
        ))}
      {renderControl()}
      {field.description && (
        <p className="text-xs text-zinc-500">{field.description}</p>
      )}
    </div>
  );
});

// ============================================================
// ASSET FORM
// ============================================================

const AssetForm = ({
  fields = EMPTY_ARRAY,
  initialValues = EMPTY_OBJECT,
  assetId = null,
  metadata = EMPTY_OBJECT,
  submitLabel,
  cancelLabel = "Cancel",
  onSuccess,
  onCancel,
}) => {
  const formId = useId();
  const { createAsset, updateAsset, loading, error } = useAssets();

  const [formData, setFormData] = useState(() =>
    getInitialValues(fields, initialValues)
  );
  const [files, setFiles] = useState({});
  const [submitError, setSubmitError] = useState("");
  const submittingRef = useRef(false);

  const fieldsSig = useMemo(() => fieldsSignature(fields), [fields]);

  useUpdateEffect(() => {
    setFormData(getInitialValues(fields, initialValues));
    setFiles({});
    setSubmitError("");
    return undefined;
  }, [assetId, fieldsSig, initialValues]);

  const handleChange = useCallback((name, value, type) => {
    setFormData((cur) => ({ ...cur, [name]: coerceNumber(type, value) }));
    setSubmitError("");
  }, []);

  const handleRelationChange = useCallback((field, selectedValue, selectedAsset) => {
    const populated = {};
    if (selectedAsset && field.relation?.populate) {
      for (const [targetField, sourcePath] of Object.entries(
        field.relation.populate
      )) {
        populated[targetField] = getPathValue(selectedAsset, sourcePath);
      }
    }
    setFormData((cur) => ({ ...cur, [field.name]: selectedValue, ...populated }));
    setSubmitError("");
  }, []);

  const handleFileChange = useCallback((name, selectedFiles, multiple) => {
    const selected = Array.from(selectedFiles || []);
    setFiles((cur) => {
      if (!multiple) return { ...cur, [name]: selected.slice(0, 1) };
      const existing = cur[name] || [];
      const seen = new Set(
        existing.map((f) => `${f.name}-${f.size}-${f.lastModified}`)
      );
      const added = selected.filter(
        (f) => !seen.has(`${f.name}-${f.size}-${f.lastModified}`)
      );
      return { ...cur, [name]: [...existing, ...added] };
    });
    setSubmitError("");
  }, []);

  const handleRemoveFile = useCallback((fieldName, fileIndex) => {
    setFiles((cur) => ({
      ...cur,
      [fieldName]: (cur[fieldName] || []).filter((_, i) => i !== fileIndex),
    }));
  }, []);

  const visibleFields = useMemo(
    () =>
      fields.filter(
        (f) => f.type !== "hidden" && isFieldVisible(f, formData)
      ),
    [fields, formData]
  );

  const validateForm = () => {
    for (const field of fields) {
      if (!isFieldVisible(field, formData)) continue;
      const msg = validateField(field, formData[field.name], formData, files);
      if (msg) return msg;
    }
    return null;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    setSubmitError("");

    const validationMessage = validateForm();
    if (validationMessage) {
      setSubmitError(validationMessage);
      return;
    }

    submittingRef.current = true;

    try {
      const payload = {
        ...metadata,
        data: { ...formData },
      };

      const formDataToSend = new FormData();
      formDataToSend.append("data", JSON.stringify(payload));
      for (const [fieldName, selectedFiles] of Object.entries(files)) {
        for (const file of selectedFiles || []) {
          formDataToSend.append(fieldName, file);
        }
      }

      let result;
      try {
        result = assetId
          ? await updateAsset(assetId, formDataToSend)
          : await createAsset(formDataToSend);
      } catch (err) {
        setSubmitError(getErrorMessage(err));
        return;
      }

      if (typeof onSuccess === "function") {
        try {
          await onSuccess(result);
        } catch (err) {
          setSubmitError(
            `Saved, but the follow-up step failed: ${getErrorMessage(err)}`
          );
        }
      }
    } finally {
      submittingRef.current = false;
    }
  };

  const shownError = submitError || (error ? getErrorMessage(error) : "");

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {shownError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{shownError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {visibleFields.map((field) => (
          <FieldRow
            key={field.name}
            field={field}
            id={`${formId}-${field.name}`}
            value={formData[field.name] ?? ""}
            selectedFiles={files[field.name]}
            busy={loading}
            className={`space-y-1.5 ${
              field.fullWidth === false ? "sm:col-span-1" : "sm:col-span-2"
            }`}
            onChange={handleChange}
            onFiles={handleFileChange}
            onRemoveFile={handleRemoveFile}
            onRelationChange={handleRelationChange}
          />
        ))}
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-zinc-100 pt-5">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading && (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          )}
          {loading
            ? "Saving..."
            : submitLabel || (assetId ? "Update Record" : "Create Record")}
        </button>
      </div>
    </form>
  );
};

export default AssetForm;