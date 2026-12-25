
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Users,
  GraduationCap,
  BookOpen,
  UserPlus,
  ClipboardList,
  ArrowUpRight,
  Loader2,
  AlertCircle,
  Plus,
  School,
  Activity,
  Phone,
  Mail,
  CalendarDays,
  MapPin,
  Building2,
  ChevronRight,
  Clock3,
  CheckCircle2,
} from "lucide-react";

import useAuth from "@/Auth/hooks/useAuth";
import useAssets from "@/API/useAssets";

/* ============================================================
   HELPERS
============================================================ */

const getData = (asset) => asset?.data || asset || {};

const getId = (asset) =>
  asset?._id || asset?.id || getData(asset)?.id || "No ID";

const getType = (asset) => asset?.type || "Unknown type";

const getStatus = (asset) =>
  String(getData(asset)?.status || "").toLowerCase();

const getImageUrl = (value) => {
  if (!value) return "";

  if (typeof value === "string") return value.trim();

  if (Array.isArray(value)) return getImageUrl(value[0]);

  if (typeof value === "object") {
    return (
      value.secure_url ||
      value.url ||
      value.imageUrl ||
      value.src ||
      getImageUrl(value.data) ||
      ""
    );
  }

  return "";
};

const formatNumber = (value) => Number(value || 0).toLocaleString();

const formatDate = (value) => {
  if (!value) return "Recently";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Recently";

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatLabel = (value) => {
  if (!value) return "";

  return String(value)
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getTimestamp = (asset) => {
  const data = getData(asset);
  const value =
    data.createdAt || asset?.createdAt || data.admissionDate || data.time;

  const timestamp = new Date(value || 0).getTime();

  return Number.isNaN(timestamp) ? 0 : timestamp;
};

/* ============================================================
   ASSET REFERENCE
============================================================ */

const AssetReference = ({ asset }) => (
  <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-zinc-400">
    <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-medium text-zinc-500">
      {getType(asset)}
    </span>
    <span className="break-all">ID: {getId(asset)}</span>
  </div>
);

/* ============================================================
   DASHBOARD
============================================================ */

const DashboardPage = () => {
  const { user } = useAuth();
  const [logoError, setLogoError] = useState(false);

  /* BUSINESS / INSTITUTE PROFILE */

  const {
    assets: instituteProfiles = [],
    loading: loadingInstitute,
    error: instituteError,
  } = useAssets({ type: "business_profile" });

  /* STUDENTS */

  const {
    assets: students = [],
    loading: loadingStudents,
    error: studentsError,
  } = useAssets({ type: "student" });

  /* CLASSES */

  const {
    assets: classes = [],
    loading: loadingClasses,
    error: classesError,
  } = useAssets({ type: "class" });

  /* BATCHES */

  const {
    assets: batches = [],
    loading: loadingBatches,
    error: batchesError,
  } = useAssets({ type: "batches" });

  /* ADMISSIONS */

  const {
    assets: admissions = [],
    loading: loadingAdmissions,
    error: admissionsError,
  } = useAssets({ type: "admissions" });

  /* ACTIVITY LOGS */

  const {
    assets: activities = [],
    loading: loadingActivities,
    error: activitiesError,
  } = useAssets({ type: "activity_log" });

  /* LOADING AND ERRORS */

  const isLoading =
    loadingInstitute ||
    loadingStudents ||
    loadingClasses ||
    loadingBatches ||
    loadingAdmissions ||
    loadingActivities;

  const hasError =
    instituteError ||
    studentsError ||
    classesError ||
    batchesError ||
    admissionsError ||
    activitiesError;

  /* FIND CURRENT USER'S EDUCATION BUSINESS PROFILE */

  const instituteProfile = useMemo(() => {
    if (!user?.uid) return null;

    return (
      instituteProfiles.find(
        (asset) =>
          asset?.ownerId === user.uid &&
          asset?.type === "business_profile" &&
          asset?.businessType === "education",
      ) || null
    );
  }, [instituteProfiles, user]);

  const institute = getData(instituteProfile);

  /* INSTITUTE INFORMATION */

  const instituteName =
    institute.companyName || "Institute Profile Not Set Up";

  const instituteType = institute.institutionType || "Institute";

  const instituteLogo = getImageUrl(institute.institutionLogo);

  const instituteAddress = [
    institute.headquartersAddress,
    institute.village,
    institute.postOffice,
    institute.upazila,
    institute.district,
    institute.division,
    institute.country,
  ]
    .filter(Boolean)
    .join(", ");

  const academicYear = institute.academicYear || "Not configured";

  const institutePhone =
    institute.supportPhone || institute.admissionPhone || "";

  const instituteEmail =
    institute.officialEmail || institute.contactPersonEmail || "";

  const instituteHead =
    institute.ownerName || institute.contactPerson || "";

  useEffect(() => {
    setLogoError(false);
  }, [instituteLogo]);

  /* ACADEMIC PROGRAMMES */

  const programmes = useMemo(() => {
    const value = institute.academicPrograms;

    if (!value) return [];

    if (Array.isArray(value)) return value;

    if (typeof value === "string") {
      return value
        .split(/[,;\n]/)
        .map((item) => item.trim())
        .filter(Boolean);
    }

    return [];
  }, [institute.academicPrograms]);

  /* STUDENT COUNTS */

  const activeStudents = useMemo(
    () =>
      students.filter((student) => {
        const status = getStatus(student);
        return status === "active" || status === "enrolled";
      }),
    [students],
  );

  /* CLASS COUNTS */

  const activeClasses = useMemo(
    () =>
      classes.filter((item) => {
        const status = getStatus(item);
        return !status || status === "active";
      }),
    [classes],
  );

  /* BATCH COUNTS */

  const activeBatches = useMemo(
    () =>
      batches.filter((item) => {
        const status = getStatus(item);
        return status === "active" || status === "ongoing";
      }),
    [batches],
  );

  /* ENROLLMENT COUNTS */

  const activeEnrollments = useMemo(
    () =>
      admissions.filter((item) => {
        const status = getStatus(item);
        return status === "enrolled" || status === "active";
      }),
    [admissions],
  );

  /* RECENT STUDENTS */

  const recentStudents = useMemo(
    () =>
      [...students]
        .sort((a, b) => getTimestamp(b) - getTimestamp(a))
        .slice(0, 5),
    [students],
  );

  /* RECENT ACTIVITIES */

  const recentActivities = useMemo(
    () =>
      [...activities]
        .sort((a, b) => getTimestamp(b) - getTimestamp(a))
        .slice(0, 6),
    [activities],
  );

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <main className="min-h-screen bg-[#f8fafc]">

      {/* INSTITUTE HEADER */}

      <header className="border-b border-zinc-200/80 bg-white">
        <div className="px-5 py-7 lg:px-8">

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">

            <div className="flex min-w-0 items-center gap-4">

              {instituteLogo && !logoError ? (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-zinc-200 bg-white p-2 shadow-sm">
                  <img
                    key={instituteLogo}
                    src={instituteLogo}
                    alt={`${instituteName} logo`}
                    onError={() => setLogoError(true)}
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 text-white shadow-sm">
                  <School size={34} />
                </div>
              )}

              <div className="min-w-0">

                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.15em] text-zinc-500">
                    {formatLabel(instituteType) || "Institute Dashboard"}
                  </span>

                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                    Management Portal
                  </span>
                </div>

                <h1 className="truncate text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                  {instituteName}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">

                  {institute.shortCode && (
                    <span className="font-semibold text-zinc-700">
                      {institute.shortCode}
                    </span>
                  )}

                  {instituteAddress && (
                    <span className="flex items-center gap-1.5">
                      <MapPin size={13} />
                      {instituteAddress}
                    </span>
                  )}

                </div>

                {instituteProfile && (
                  <AssetReference asset={instituteProfile} />
                )}

              </div>
            </div>

            {/* ACADEMIC YEAR */}

            <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 lg:min-w-[210px]">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-zinc-700 shadow-sm">
                <CalendarDays size={21} />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Academic Year
                </p>
                <p className="mt-1 text-base font-bold text-zinc-950">
                  {academicYear}
                </p>
              </div>

            </div>

          </div>

          {/* CONTACT INFORMATION */}

          {(institutePhone || instituteEmail || instituteHead) && (
            <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3 border-t border-zinc-100 pt-5">

              {institutePhone && (
                <div className="flex items-center gap-2 text-xs text-zinc-600">
                  <Phone size={14} className="text-zinc-400" />
                  {institutePhone}
                </div>
              )}

              {instituteEmail && (
                <div className="flex items-center gap-2 text-xs text-zinc-600">
                  <Mail size={14} className="text-zinc-400" />
                  {instituteEmail}
                </div>
              )}

              {instituteHead && (
                <div className="flex items-center gap-2 text-xs text-zinc-600">
                  <Users size={14} className="text-zinc-400" />
                  {institute.headDesignation || "Owner"}: {instituteHead}
                </div>
              )}

            </div>
          )}

        </div>
      </header>

      {/* MAIN CONTENT */}

      <div className="space-y-8 px-5 py-7 lg:px-8">

        {/* LOADING */}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
            <Loader2 size={15} className="animate-spin" />
            Syncing institute data...
          </div>
        )}

        {/* ERRORS */}

        {hasError && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            Some dashboard information could not be loaded.
          </div>
        )}

        {!loadingInstitute && !instituteProfile && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <AlertCircle size={19} className="mt-0.5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                Education business profile not found
              </p>
              <p className="mt-1 text-xs text-amber-800">
                Expected a business_profile asset with businessType
                "education" and ownerId matching your Firebase UID.
              </p>
            </div>
          </div>
        )}

        {/* ACADEMIC PROGRAMMES */}

        {programmes.length > 0 && (
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">

            <SectionHeading
              title="Academic Programmes"
              description="Programmes offered by this institute."
            />

            <div className="mt-5 flex flex-wrap gap-2">
              {programmes.map((programme, index) => {
                const value =
                  typeof programme === "object"
                    ? programme.name || programme.label || programme.value
                    : programme;

                return (
                  <span
                    key={`${value}-${index}`}
                    className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold capitalize text-zinc-700 transition hover:border-zinc-400"
                  >
                    {formatLabel(value)}
                  </span>
                );
              })}
            </div>

          </section>
        )}

        {/* INSTITUTE OVERVIEW */}

        <section>

          <SectionHeading
            title="Institute Overview"
            description="A snapshot of your institute's current records."
          />

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total Students"
              value={formatNumber(students.length)}
              description="Registered student profiles"
              icon={Users}
              iconStyle="bg-blue-50 text-blue-700"
              href="/dashboard/1.academymanagement/managestudents"
            />

            <StatCard
              title="Active Classes"
              value={formatNumber(activeClasses.length)}
              description="Available class definitions"
              icon={BookOpen}
              iconStyle="bg-violet-50 text-violet-700"
              href="/dashboard/1.academymanagement/classmanager"
            />

            <StatCard
              title="Active Batches"
              value={formatNumber(activeBatches.length)}
              description="Currently running batches"
              icon={GraduationCap}
              iconStyle="bg-amber-50 text-amber-700"
              href="/dashboard/1.academymanagement/admissions"
            />

            <StatCard
              title="Active Enrollments"
              value={formatNumber(activeEnrollments.length)}
              description="Current batch enrollments"
              icon={UserPlus}
              iconStyle="bg-emerald-50 text-emerald-700"
              href="/dashboard/1.academymanagement/admissions"
            />

          </div>
        </section>

        {/* QUICK ACTIONS */}

        <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">

          <SectionHeading
            title="Quick Actions"
            description="Shortcuts to common institute management tasks."
          />

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

            <QuickAction
              icon={Plus}
              label="View Student"
              description="Manage Enrolled student profile"
              href="/dashboard/1.academymanagement/studentprofiles"
            />

            <QuickAction
              icon={UserPlus}
              label="Pre-enrollment"
              description="Register prospective students"
              href="/dashboard/1.academymanagement/preenroll"
            />

            <QuickAction
              icon={BookOpen}
              label="Create Class"
              description="Add a class or grade"
              href="/dashboard/1.academymanagement/classmanager"
            />

            <QuickAction
              icon={GraduationCap}
              label="Create Batch"
              description="Start a new batch"
              href="/dashboard/1.academymanagement/admissions"
            />

          </div>
        </section>

        {/* RECENT STUDENTS AND SUMMARY */}

        <div className="grid gap-6 xl:grid-cols-3">

          {/* RECENT STUDENTS */}

          <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm xl:col-span-2">

            <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-5">

              <SectionHeading
                title="Recently Registered Students"
                description="Latest student profiles added to the institute."
              />

              <Link
                href="/dashboard/2.institutemanagement/managestudents"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950"
              >
                View all
                <ArrowUpRight size={15} />
              </Link>

            </div>

            <div className="divide-y divide-zinc-100">

              {recentStudents.length > 0 ? (
                recentStudents.map((student, index) => {
                  const data = getData(student);

                  return (
                    <div
                      key={getId(student) || index}
                      className="flex items-center gap-3 px-5 py-4 transition hover:bg-zinc-50/70"
                    >

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                        <Users size={19} />
                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="truncate text-sm font-semibold text-zinc-900">
                          {data.name || "Unnamed Student"}
                        </p>

                        <p className="mt-1 truncate text-xs text-zinc-500">
                          {data.studentId || "No student ID"}
                          {data.className ? ` · ${data.className}` : ""}
                        </p>

                        <AssetReference asset={student} />

                      </div>

                      <div className="shrink-0 text-right">

                        <span className="inline-flex rounded-full bg-zinc-100 px-2.5 py-1 text-[10px] font-semibold capitalize text-zinc-600">
                          {data.status || "Registered"}
                        </span>

                        <p className="mt-2 text-[11px] text-zinc-400">
                          {formatDate(
                            data.createdAt ||
                              student.createdAt ||
                              data.admissionDate,
                          )}
                        </p>

                      </div>

                    </div>
                  );
                })
              ) : (
                <EmptyState message="No student profiles found yet." />
              )}

            </div>
          </section>

          {/* OPERATIONAL SUMMARY */}

          <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">

            <div className="border-b border-zinc-100 px-5 py-5">
              <SectionHeading
                title="Operational Summary"
                description="Current institute records."
              />
            </div>

            <div className="divide-y divide-zinc-100">

              <SummaryItem
                label="Registered Students"
                value={students.length}
                icon={Users}
              />

              <SummaryItem
                label="Active Students"
                value={activeStudents.length}
                icon={UserPlus}
              />

              <SummaryItem
                label="Active Enrollments"
                value={activeEnrollments.length}
                icon={ClipboardList}
              />

              <SummaryItem
                label="Active Classes"
                value={activeClasses.length}
                icon={BookOpen}
              />

              <SummaryItem
                label="Active Batches"
                value={activeBatches.length}
                icon={GraduationCap}
              />

            </div>
          </section>

        </div>

        {/* RECENT ACTIVITY */}

        <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">

          <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-5">

            <SectionHeading
              title="Recent Activity"
              description="Recent recorded institute operations."
            />

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
              <Activity size={19} />
            </div>

          </div>

          <div className="divide-y divide-zinc-100">

            {recentActivities.length > 0 ? (
              recentActivities.map((activity, index) => {
                const data = getData(activity);

                return (
                  <ActivityItem
                    key={getId(activity) || index}
                    title={data.title || "Institute Update"}
                    description={
                      data.description || "An operation was recorded."
                    }
                    time={formatDate(
                      data.createdAt || activity.createdAt || data.time,
                    )}
                    asset={activity}
                  />
                );
              })
            ) : (
              <EmptyState message="No activity has been recorded yet." />
            )}

          </div>
        </section>

      </div>
    </main>
  );
};

/* ============================================================
   REUSABLE COMPONENTS
============================================================ */

const SectionHeading = ({ title, description }) => (
  <div>
    <h2 className="text-sm font-bold tracking-tight text-zinc-950">
      {title}
    </h2>
    <p className="mt-1 text-xs text-zinc-500">
      {description}
    </p>
  </div>
);

/* ============================================================
   STAT CARD
============================================================ */

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  iconStyle,
  href,
}) => (
  <Link
    href={href}
    className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-zinc-300 hover:shadow-md"
  >

    <div className="flex items-start justify-between">

      <div className="min-w-0">

        <p className="text-xs font-semibold text-zinc-500">
          {title}
        </p>

        <p className="mt-3 text-3xl font-bold tracking-tight text-zinc-950">
          {value}
        </p>

        <p className="mt-2 text-xs text-zinc-400">
          {description}
        </p>

      </div>

      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}>
        <Icon size={21} />
      </div>

    </div>

    <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-3">

      <span className="text-[11px] font-medium text-zinc-400">
        View details
      </span>

      <ArrowUpRight
        size={15}
        className="text-zinc-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-900"
      />

    </div>

  </Link>
);

/* ============================================================
   QUICK ACTION
============================================================ */

const QuickAction = ({ icon: Icon, label, description, href }) => (
  <Link
    href={href}
    className="group flex items-center gap-3 rounded-xl border border-zinc-200 p-4 transition duration-200 hover:border-zinc-400 hover:bg-zinc-50"
  >

    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 transition group-hover:bg-zinc-900 group-hover:text-white">
      <Icon size={19} />
    </div>

    <div className="min-w-0 flex-1">

      <p className="text-sm font-semibold text-zinc-900">
        {label}
      </p>

      <p className="mt-1 text-xs text-zinc-500">
        {description}
      </p>

    </div>

    <ChevronRight
      size={16}
      className="shrink-0 text-zinc-300 transition group-hover:translate-x-1 group-hover:text-zinc-700"
    />

  </Link>
);

/* ============================================================
   SUMMARY ITEM
============================================================ */

const SummaryItem = ({ label, value, icon: Icon }) => (
  <div className="flex items-center gap-3 px-5 py-4 transition hover:bg-zinc-50">

    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600">
      <Icon size={17} />
    </div>

    <div className="min-w-0 flex-1">
      <p className="text-xs font-medium text-zinc-600">
        {label}
      </p>
    </div>

    <p className="text-base font-bold tabular-nums text-zinc-950">
      {formatNumber(value)}
    </p>

  </div>
);

/* ============================================================
   ACTIVITY ITEM
============================================================ */

const ActivityItem = ({ title, description, time, asset }) => (
  <div className="flex items-start gap-4 px-5 py-4 transition hover:bg-zinc-50/70">

    <div className="relative flex shrink-0 flex-col items-center">

      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-700">
        <Activity size={16} />
      </div>

    </div>

    <div className="min-w-0 flex-1">

      <p className="text-sm font-semibold text-zinc-900">
        {title}
      </p>

      <p className="mt-1 text-xs leading-relaxed text-zinc-500">
        {description}
      </p>

      {asset && <AssetReference asset={asset} />}

    </div>

    <div className="flex shrink-0 items-center gap-1.5 text-[11px] text-zinc-400">
      <Clock3 size={12} />
      {time}
    </div>

  </div>
);

/* ============================================================
   EMPTY STATE
============================================================ */

const EmptyState = ({ message }) => (
  <div className="flex flex-col items-center justify-center px-5 py-12 text-center">

    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400">
      <ClipboardList size={22} />
    </div>

    <p className="text-sm font-medium text-zinc-600">
      {message}
    </p>

  </div>
);

export default DashboardPage;
