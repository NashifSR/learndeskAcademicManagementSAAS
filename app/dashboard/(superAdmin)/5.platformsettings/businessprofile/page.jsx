"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Phone,
  Mail,
  Hash,
  MapPin,
  Plus,
  Pencil,
  Building2,
  ExternalLink,
  Loader2,
  AlertCircle,
} from "lucide-react";

import useAssets from "@/API/useAssets";

const BASE_PATH = "/dashboard/5.platformsettings/businessprofile";
const CREATE_PATH = `${BASE_PATH}/create`;

// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------

const getProfileId = (profile) =>
  profile?.id || profile?._id || profile?.identifier || null;

const getProfileData = (profile) => {
  if (!profile) return {};

  if (
    profile.data &&
    typeof profile.data === "object" &&
    !Array.isArray(profile.data)
  ) {
    return profile.data;
  }

  return profile;
};

const getInstitutionName = (data) =>
  data?.companyName ||
  data?.institutionName ||
  data?.name ||
  data?.businessName ||
  "Untitled Institution";

// First non-empty phone among the profile's phone fields.
const getPrimaryPhone = (data) =>
  [
    data?.supportPhone,
    data?.admissionPhone,
    data?.headPhone,
    data?.contactPersonPhone,
    data?.alternatePhone,
  ].find((value) => typeof value === "string" && value.trim()) || null;

const formatLabel = (key) =>
  key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (letter) => letter.toUpperCase());

const formatValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (Array.isArray(value)) {
    return value.map(formatValue).filter(Boolean).join(", ") || null;
  }

  if (typeof value === "object") {
    return (
      value.url ||
      value.secure_url ||
      value.name ||
      value.label ||
      null
    );
  }

  return String(value);
};

const getExternalUrl = (value) => {
  if (!value) return null;

  const text = String(value).trim();

  if (!text) return null;

  const url = /^https?:\/\//i.test(text)
    ? text
    : `https://${text}`;

  try {
    const parsed = new URL(url);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return null;
    }

    return parsed.href;
  } catch {
    return null;
  }
};

// ------------------------------------------------------------
// UI pieces
// ------------------------------------------------------------

const ProfileField = ({ icon: Icon, label, value }) => {
  const formattedValue = formatValue(value);

  if (!formattedValue) return null;

  return (
    <div className="flex items-start gap-3">
      {Icon && (
        <Icon size={16} className="mt-0.5 shrink-0 text-gray-400" />
      )}

      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
          {label}
        </p>

        <p className="mt-0.5 break-words text-sm text-gray-700">
          {formattedValue}
        </p>
      </div>
    </div>
  );
};

const Section = ({ title, children }) => (
  <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
    <h2 className="mb-5 border-b border-gray-100 pb-3 text-sm font-semibold text-gray-900">
      {title}
    </h2>

    {children}
  </section>
);

// ------------------------------------------------------------
// Profile sections
// ------------------------------------------------------------

const SECTIONS = [
  {
    title: "Institution Identity",
    fields: [
      "institutionDescription",
      "establishedYear",
      "ownershipType",
      "parentOrganization",
    ],
  },
  {
    title: "Legal & Registration",
    fields: [
      "eiinNumber",
      "registrationNumber",
      "btebCode",
      "educationBoard",
      "affiliation",
      "accreditation",
      "taxIdentificationNumber",
    ],
  },
  {
    title: "Contact Information",
    fields: [
      "officialEmail",
      "supportPhone",
      "alternatePhone",
      "admissionPhone",
      "website",
      "facebook",
      "linkedin",
      "youtube",
    ],
  },
  {
    title: "Location & Campus",
    fields: [
      "headquartersAddress",
      "campusName",
      "district",
      "division",
      "postalCode",
      "country",
      "additionalCampuses",
    ],
  },
  {
    title: "Leadership & Administration",
    fields: [
      "ownerName",
      "headDesignation",
      "headEmail",
      "headPhone",
      "contactPerson",
      "contactPersonDesignation",
      "contactPersonPhone",
      "contactPersonEmail",
    ],
  },
  {
    title: "Academic Information",
    fields: [
      "academicYear",
      "academicCalendar",
      "mediumOfInstruction",
      "curriculum",
      "academicPrograms",
      "departments",
      "gradingSystem",
      "academicLevels",
      "admissionStatus",
      "admissionRequirements",
    ],
  },
  {
    title: "Operational Information",
    fields: [
      "operatingDays",
      "openingHours",
      "studentCapacity",
      "currentStudentCount",
      "staffCount",
      "numberOfCampuses",
    ],
  },
  {
    title: "Facilities",
    fields: [
      "facilities",
      "laboratoryDetails",
      "libraryDetails",
      "transportFacilities",
      "hostelFacilities",
      "internetFacilities",
    ],
  },
  {
    title: "Mission, Vision & Values",
    fields: ["mission", "vision", "coreValues"],
  },
];

const LINK_FIELDS = ["website", "facebook", "linkedin", "youtube"];

// ------------------------------------------------------------
// Page
// ------------------------------------------------------------

const BusinessProfile = () => {
  const {
    assets: rawProfiles = [],
    loading,
  } = useAssets({
    type: "business_profile",
  });

  const profiles = useMemo(() => {
    if (!Array.isArray(rawProfiles)) return [];
    return rawProfiles.filter((profile) => getProfileId(profile));
  }, [rawProfiles]);

  const profile = profiles[0] || null;
  const profileData = getProfileData(profile);
  const institutionName = getInstitutionName(profileData);

  const logoValue = profileData.institutionLogo;

  const logo =
    typeof logoValue === "string"
      ? logoValue
      : logoValue?.url || logoValue?.secure_url || null;

  const hasAdditionalInformation = SECTIONS.some((section) =>
    section.fields.some((key) => formatValue(profileData[key]))
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <Loader2 size={20} className="animate-spin" />
          Loading institution profile...
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center p-6">
        <div className="w-full rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-700">
            <Building2 size={30} />
          </div>

          <h1 className="text-xl font-bold text-gray-900">
            No Institution Profile Found
          </h1>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            Create an institution profile to register your school,
            college, TVET institute or training center on LearnDesk.
          </p>

          <Link
            href={CREATE_PATH}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
          >
            <Plus size={17} />
            Create Institution Profile
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-7xl space-y-6 bg-gray-50 p-4 sm:p-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-gray-900">
          Institution Profile
        </h1>

        <p className="mt-1 text-xs text-gray-500">
          View and manage your institution&apos;s information.
        </p>
      </div>

      {/* Main institution information */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 bg-white p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                {logo ? (
                  <img
                    src={logo}
                    alt={`${institutionName} logo`}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <GraduationCap size={30} className="text-gray-400" />
                )}
              </div>

              <div className="min-w-0">
                <h2 className="text-lg font-bold text-gray-900">
                  {institutionName}
                </h2>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {profileData.institutionType && (
                    <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                      {profileData.institutionType}
                    </span>
                  )}

                  {profileData.shortCode && (
                    <span className="rounded-md border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-600">
                      {profileData.shortCode}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={CREATE_PATH}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                <Pencil size={14} />
                Edit Profile
              </Link>
            </div>
          </div>
        </div>

        {/* Quick contact information */}
        <div className="grid grid-cols-1 gap-5 bg-gray-50 p-6 sm:grid-cols-2 lg:grid-cols-4">
          <ProfileField
            icon={Hash}
            label="EIIN / Registration"
            value={
              profileData.eiinNumber ||
              profileData.registrationNumber
            }
          />

          <ProfileField
            icon={Mail}
            label="Official Email"
            value={profileData.officialEmail}
          />

          <ProfileField
            icon={Phone}
            label="Primary Phone"
            value={getPrimaryPhone(profileData)}
          />

          <ProfileField
            icon={MapPin}
            label="Main Campus"
            value={profileData.headquartersAddress}
          />
        </div>
      </div>

      {/* Profile information sections */}
      {hasAdditionalInformation ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {SECTIONS.map((section) => {
            const visibleFields = section.fields
              .map((key) => ({
                key,
                value: formatValue(profileData[key]),
              }))
              .filter((field) => field.value);

            if (!visibleFields.length) return null;

            return (
              <Section key={section.title} title={section.title}>
                <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
                  {visibleFields.map(({ key, value }) => {
                    const externalUrl = LINK_FIELDS.includes(key)
                      ? getExternalUrl(value)
                      : null;

                    return (
                      <div
                        key={key}
                        className={
                          value.length > 100 ? "sm:col-span-2" : ""
                        }
                      >
                        <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
                          {formatLabel(key)}
                        </p>

                        <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                          {value}
                        </p>

                        {externalUrl && (
                          <a
                            href={externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                          >
                            Visit link
                            <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Section>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
          <AlertCircle
            className="mx-auto mb-3 text-gray-400"
            size={24}
          />

          <p className="text-sm font-medium text-gray-700">
            Additional institution information has not been added.
          </p>

          <Link
            href={CREATE_PATH}
            className="mt-3 inline-flex text-xs font-semibold text-blue-600 hover:underline"
          >
            Complete institution profile
          </Link>
        </div>
      )}
    </div>
  );
};

export default BusinessProfile;