"use client";

import { useCallback, useContext, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import AssetForm from "@/API/ui/AssetForm";
import CvForm from "./CvForm";

import { AuthContext } from "@/Auth/context/AuthContext";

// Custom forms keyed by metadata.formType. Anything else uses AssetForm.
const FORM_REGISTRY = {
  cv: CvForm,
};

const normalizeEmail = (email) =>
  typeof email === "string" ? email.toLowerCase().trim() || null : null;

const normalizeName = (user) =>
  [user?.displayName, user?.name, user?.fullName]
    .find((v) => typeof v === "string" && v.trim())
    ?.trim() || null;

const LoadingCard = ({ label }) => (
  <div
    role="status"
    className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500 shadow-sm"
  >
    <Loader2
      size={18}
      className="animate-spin text-zinc-900"
      aria-hidden="true"
    />
    <span>{label}</span>
  </div>
);

const ErrorCard = ({ message }) => (
  <div
    role="alert"
    className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700"
  >
    {message}
  </div>
);

const UniversalDataCollectionTemplate = ({
  initialData,
  assetId = null,
  title,
  description,
  bare,
  metadata: config,
  fields,
  redirectTo,
  onSuccessCallback,
  onCancel,
  onDataChange,
}) => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const router = useRouter();

  const firebaseId = user?.uid || null;
  const normalizedEmail = normalizeEmail(user?.email);
  const normalizedName = normalizeName(user);

  // The identifier is the signed-in user's uid: the same value on every asset
  // they create. It is only ever written to metadata, never to the data itself.
  const identifier = firebaseId;

  const type = config?.type;
  const business = config?.business;
  const businessId = config?.businessId;
  const formType = config?.formType;
  const submitLabel = config?.submitLabel;
  const visibility = config?.visibility;

  const domainMetadata = useMemo(() => {
    if (!config || typeof config !== "object") return {};
    const {
      type: _t,
      business: _b,
      businessId: _bi,
      formType: _f,
      submitLabel: _s,
      visibility: _v,
      identifier: _i,
      ...rest
    } = config;
    return rest;
  }, [config]);

  // Ownership fields, stamped into metadata only.
  const actor = useMemo(
    () => ({
      ownerId: firebaseId,
      ownerEmail: normalizedEmail,
      ownerName: normalizedName,
    }),
    [firebaseId, normalizedEmail, normalizedName],
  );

  // Stamps identifier + owner fields into payload.metadata. Any top-level
  // `identifier` on the payload is removed so it never ends up in the data.
  const attachEnvelope = useCallback(
    (payload) => {
      if (payload && typeof payload === "object" && !Array.isArray(payload)) {
        const { identifier: _stripped, ...data } = payload;
        return {
          ...data,
          metadata: {
            ...(payload.metadata && typeof payload.metadata === "object"
              ? payload.metadata
              : {}),
            identifier,
            ...actor,
          },
        };
      }

      return {
        metadata: {
          identifier,
          ...actor,
        },
        data: payload ?? null,
      };
    },
    [actor, identifier],
  );

  const handleDataChange = useCallback(
    (nextValues) => {
      if (typeof onDataChange !== "function") return;
      onDataChange(attachEnvelope(nextValues));
    },
    [onDataChange, attachEnvelope],
  );

  const handleSuccess = useCallback(
    (result) => {
      const stamped = attachEnvelope(result);
      if (typeof onSuccessCallback === "function") {
        onSuccessCallback(stamped);
      } else if (redirectTo) {
        router.push(redirectTo);
      }
    },
    [attachEnvelope, onSuccessCallback, redirectTo, router],
  );

  const handleCancel = useCallback(() => {
    if (typeof onCancel === "function") {
      onCancel();
    } else {
      router.back();
    }
  }, [onCancel, router]);

  // Memoized (and kept above the early returns so hook order stays stable)
  // so child forms don't receive new object references on every render.
  const resolvedMetadata = useMemo(
    () => ({
      ...domainMetadata,
      type,
      businessType: business,
      ...(businessId ? { businessId } : {}),
      identifier,
      ...actor,
      ...(visibility ? { visibility } : {}),
    }),
    [domainMetadata, type, business, businessId, identifier, actor, visibility],
  );

  const resolvedInitialValues = useMemo(() => {
    if (!initialData || typeof initialData !== "object") return initialData;

    // Drop any legacy top-level identifier; it lives in metadata only.
    const { identifier: _stripped, ...data } = initialData;
    return {
      ...data,
      metadata: {
        ...(initialData.metadata && typeof initialData.metadata === "object"
          ? initialData.metadata
          : {}),
        identifier,
        ...actor,
      },
    };
  }, [initialData, identifier, actor]);

  if (authLoading) {
    return <LoadingCard label="Loading context..." />;
  }

  if (!user) {
    return <ErrorCard message="Sign in to save this record." />;
  }

  if (!config || typeof config !== "object") {
    return <ErrorCard message="Missing metadata configuration." />;
  }

  if (!type) {
    return <ErrorCard message="Missing required metadata.type." />;
  }

  if (!business) {
    return <ErrorCard message="Missing required metadata.business." />;
  }

  const CustomForm = formType ? FORM_REGISTRY[formType] : null;
  const ActiveForm = CustomForm || AssetForm;

  if (!CustomForm && (!Array.isArray(fields) || fields.length === 0)) {
    return <ErrorCard message="Missing required form fields." />;
  }

  const noun = formType === "cv" ? "CV" : "record";
  const resolvedSubmitLabel = submitLabel || `Save ${noun}`;

  return (
    <div
      className={
        bare
          ? "w-full"
          : "mx-auto max-w-2xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8"
      }
    >
      {(title || description) && (
        <div className="mb-6 border-b border-zinc-100 pb-5">
          {title && (
            <h2 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-1 text-sm leading-relaxed text-zinc-500">
              {description}
            </p>
          )}
        </div>
      )}

      <ActiveForm
        assetId={assetId}
        initialValues={resolvedInitialValues}
        metadata={resolvedMetadata}
        submitLabel={resolvedSubmitLabel}
        onSuccess={handleSuccess}
        onCancel={handleCancel}
        {...(CustomForm ? { onDataChange: handleDataChange } : { fields })}
      />
    </div>
  );
};

export default UniversalDataCollectionTemplate;