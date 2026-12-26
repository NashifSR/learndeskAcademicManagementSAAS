"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, GraduationCap, Loader2 } from "lucide-react";

import useAssets from "@/API/useAssets";
import UniversalDataCollectionTemplate from "@/API/ui/UniversalDataCollectionTemplate";
import { EDUCATION_PROFILE_FIELDS } from "./educationProfileFields";

const BASE_PATH = "/dashboard/5.platformsettings/businessprofile";

const getProfileId = (profile) =>
  profile?.id || profile?._id || profile?.identifier || null;

const getProfileData = (profile) => {
  if (!profile) return null;
  if (
    profile.data &&
    typeof profile.data === "object" &&
    !Array.isArray(profile.data)
  ) {
    return profile.data;
  }
  return profile;
};

const Create = () => {
  const router = useRouter();
  const { assets: rawProfiles = [], loading } = useAssets({
    type: "business_profile",
  });

  const existingProfile = useMemo(() => {
    if (!Array.isArray(rawProfiles)) return null;
    return rawProfiles[0] || null;
  }, [rawProfiles]);

  const assetId = getProfileId(existingProfile);
  const isEditing = Boolean(assetId);

  const initialData = useMemo(
    () => getProfileData(existingProfile),
    [existingProfile],
  );

  const handleSuccess = () => {
    router.push(BASE_PATH);
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-brand-bg p-4 sm:p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <Link
            href={BASE_PATH}
            className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-brand-muted transition hover:text-brand-dark"
          >
            <ArrowLeft size={15} />
            Back to Institution Profile
          </Link>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-brand-dark p-3 text-white">
              <GraduationCap size={22} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-brand-dark">
                {isEditing ? "Edit Institution" : "Register Institution"}
              </h1>
              <p className="mt-1 text-xs text-brand-muted">
                {isEditing
                  ? "Update your institution's organizational profile on LearnDesk."
                  : "Create your institution's organizational profile on LearnDesk."}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-brand-border bg-brand-card p-5 shadow-sm sm:p-8">
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-brand-muted">
              <Loader2 size={18} className="animate-spin" />
              Loading institution profile...
            </div>
          ) : (
            <UniversalDataCollectionTemplate
              title=""
              description=""
              assetId={assetId}
              initialData={initialData}
              metadata={{
                type: "business_profile",
                business: "education",
                visibility: "private",
              }}
              fields={EDUCATION_PROFILE_FIELDS}
              onSuccessCallback={handleSuccess}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Create;