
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
  ChevronRight,
  Clock3,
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
  <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-brand-muted">
    <span className="badge badge-neutral">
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

  const {
    assets: instituteProfiles = [],
    loading: loadingInstitute,
    error: instituteError,
  } = useAssets({ type: "business_profile" });

  const {
    assets: students = [],
    loading: loadingStudents,
    error: studentsError,
  } = useAssets({ type: "student" });

  const {
    assets: classes = [],
    loading: loadingClasses,
    error: classesError,
  } = useAssets({ type: "class" });

  const {
    assets: batches = [],
    loading: loadingBatches,
    error: batchesError,
  } = useAssets({ type: "batches" });

  const {
    assets: admissions = [],
    loading: loadingAdmissions,
    error: admissionsError,
  } = useAssets({ type: "admissions" });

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

  /* INSTITUTE PROFILE */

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

  /* COUNTS */

  const activeStudents = useMemo(
    () =>
      students.filter((student) => {
        const status = getStatus(student);
        return status === "active" || status === "enrolled";
      }),
    [students],
  );

  const activeClasses = useMemo(
    () =>
      classes.filter((item) => {
        const status = getStatus(item);
        return !status || status === "active";
      }),
    [classes],
  );

  const activeBatches = useMemo(
    () =>
      batches.filter((item) => {
        const status = getStatus(item);
        return status === "active" || status === "ongoing";
      }),
    [batches],
  );

  const activeEnrollments = useMemo(
    () =>
      admissions.filter((item) => {
        const status = getStatus(item);
        return status === "enrolled" || status === "active";
      }),
    [admissions],
  );

  /* RECENT RECORDS */

  const recentStudents = useMemo(
    () =>
      [...students]
        .sort((a, b) => getTimestamp(b) - getTimestamp(a))
        .slice(0, 5),
    [students],
  );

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
    <main className="min-h-screen bg-brand-bg">

      {/* INSTITUTE HEADER */}

      <header className="border-b border-brand-border bg-brand-card">
        <div className="page-container lg:px-8">

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">

            <div className="flex min-w-0 items-center gap-4">

              {instituteLogo && !logoError ? (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-brand-border bg-brand-card p-2 shadow-sm">
                  <img
                    key={instituteLogo}
                    src={instituteLogo}
                    alt={`${instituteName} logo`}
                    onError={() => setLogoError(true)}
                    className="h-full w-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-brand-dark text-white shadow-sm">
                  <School size={34} />
                </div>
              )}

              <div className="min-w-0">

                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                    {formatLabel(instituteType) || "Institute Dashboard"}
                  </span>

                  <span className="badge badge-success">
                    Management Portal
                  </span>
                </div>

                <h1 className="page-title truncate sm:text-3xl">
                  {instituteName}
                </h1>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-brand-muted">

                  {institute.shortCode && (
                    <span className="font-semibold text-foreground">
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

            <div className="flex items-center gap-3 rounded-lg border border-brand-border bg-brand-bg p-4 lg:min-w-[210px]">

              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-card text-foreground shadow-sm">
                <CalendarDays size={21} />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-brand-muted">
                  Academic Year
                </p>
                <p className="mt-1 text-base font-bold text-brand-dark">
                  {academicYear}
                </p>
              </div>

            </div>

          </div>

          {(institutePhone || instituteEmail || instituteHead) && (
            <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3 border-t border-brand-border pt-5">

              {institutePhone && (
                <div className="flex items-center gap-2 text-xs text-brand-muted">
                  <Phone size={14} />
                  {institutePhone}
                </div>
              )}

              {instituteEmail && (
                <div className="flex items-center gap-2 text-xs text-brand-muted">
                  <Mail size={14} />
                  {instituteEmail}
                </div>
              )}

              {instituteHead && (
                <div className="flex items-center gap-2 text-xs text-brand-muted">
                  <Users size={14} />
                  {institute.headDesignation || "Owner"}: {instituteHead}
                </div>
              )}

            </div>
          )}

        </div>
      </header>

      {/* MAIN CONTENT */}

      <div className="page-container space-y-8 lg:px-8">

        {isLoading && (
          <div className="flex items-center gap-2 text-xs font-medium text-brand-muted">
            <Loader2 size={15} className="animate-spin" />
            Syncing institute data...
          </div>
        )}

        {hasError && (
          <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            Some dashboard information could not be loaded.
          </div>
        )}

        {!loadingInstitute && !instituteProfile && (
          <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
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
          <section className="card">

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
                    className="badge badge-neutral rounded-md px-3 py-2 capitalize"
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
              iconStyle="bg-brand-primary/10 text-brand-primary"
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

        <section className="card">

          <SectionHeading
            title="Quick Actions"
            description="Shortcuts to common institute management tasks."
          />

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

            <QuickAction
              icon={Plus}
              label="View Student"
              description="Manage enrolled student profiles"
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

          <section className="card overflow-hidden p-0 xl:col-span-2">

            <div className="flex items-center justify-between border-b border-brand-border px-5 py-5">

              <SectionHeading
                title="Recently Registered Students"
                description="Latest student profiles added to the institute."
              />

              <Link
                href="/dashboard/1.academymanagement/studentprofiles"
                className="btn btn-secondary min-h-0 px-3 py-2 text-xs"
              >
                View all
                <ArrowUpRight size={15} />
              </Link>

            </div>

            <div className="divide-y divide-brand-border">

              {recentStudents.length > 0 ? (
                recentStudents.map((student, index) => {
                  const data = getData(student);

                  return (
                    <div
                      key={getId(student) || index}
                      className="flex items-center gap-3 px-5 py-4 transition hover:bg-brand-bg"
                    >

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-primary/10 text-brand-primary">
                        <Users size={19} />
                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="truncate text-sm font-semibold text-brand-dark">
                          {data.name || "Unnamed Student"}
                        </p>

                        <p className="mt-1 truncate text-xs text-brand-muted">
                          {data.studentId || "No student ID"}
                          {data.className ? ` · ${data.className}` : ""}
                        </p>

                        <AssetReference asset={student} />

                      </div>

                      <div className="shrink-0 text-right">

                        <span className="badge badge-neutral capitalize">
                          {data.status || "Registered"}
                        </span>

                        <p className="mt-2 text-[11px] text-brand-muted">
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

          <section className="card overflow-hidden p-0">

            <div className="border-b border-brand-border px-5 py-5">
              <SectionHeading
                title="Operational Summary"
                description="Current institute records."
              />
            </div>

            <div className="divide-y divide-brand-border">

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

        <section className="card overflow-hidden p-0">

          <div className="flex items-center justify-between border-b border-brand-border px-5 py-5">

            <SectionHeading
              title="Recent Activity"
              description="Recent recorded institute operations."
            />

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-bg text-brand-muted">
              <Activity size={19} />
            </div>

          </div>

          <div className="divide-y divide-brand-border">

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
    <h2 className="section-title mb-0 text-sm font-bold tracking-tight">
      {title}
    </h2>
    <p className="page-description mt-1 text-xs">
      {description}
    </p>
  </div>
);

/* STAT CARD */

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
    className="card group block transition duration-200 hover:-translate-y-1 hover:border-brand-primary/30 hover:shadow-md"
  >

    <div className="flex items-start justify-between">

      <div className="min-w-0">

        <p className="text-xs font-semibold text-brand-muted">
          {title}
        </p>

        <p className="mt-3 text-3xl font-bold tracking-tight text-brand-dark">
          {value}
        </p>

        <p className="mt-2 text-xs text-brand-muted">
          {description}
        </p>

      </div>

      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${iconStyle}`}>
        <Icon size={21} />
      </div>

    </div>

    <div className="mt-5 flex items-center justify-between border-t border-brand-border pt-3">

      <span className="text-[11px] font-medium text-brand-muted">
        View details
      </span>

      <ArrowUpRight
        size={15}
        className="text-brand-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-primary"
      />

    </div>

  </Link>
);

/* QUICK ACTION */

const QuickAction = ({ icon: Icon, label, description, href }) => (
  <Link
    href={href}
    className="group flex items-center gap-3 rounded-lg border border-brand-border p-4 transition hover:border-brand-primary/30 hover:bg-brand-bg"
  >

    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-bg text-foreground transition group-hover:bg-brand-primary group-hover:text-white">
      <Icon size={19} />
    </div>

    <div className="min-w-0 flex-1">

      <p className="text-sm font-semibold text-brand-dark">
        {label}
      </p>

      <p className="mt-1 text-xs text-brand-muted">
        {description}
      </p>

    </div>

    <ChevronRight
      size={16}
      className="shrink-0 text-brand-muted/50 transition group-hover:translate-x-1 group-hover:text-brand-primary"
    />

  </Link>
);

/* SUMMARY ITEM */

const SummaryItem = ({ label, value, icon: Icon }) => (
  <div className="flex items-center gap-3 px-5 py-4 transition hover:bg-brand-bg">

    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-bg text-brand-muted">
      <Icon size={17} />
    </div>

    <div className="min-w-0 flex-1">
      <p className="text-xs font-medium text-brand-muted">
        {label}
      </p>
    </div>

    <p className="text-base font-bold tabular-nums text-brand-dark">
      {formatNumber(value)}
    </p>

  </div>
);

/* ACTIVITY ITEM */

const ActivityItem = ({ title, description, time, asset }) => (
  <div className="flex flex-col gap-3 px-5 py-4 transition hover:bg-brand-bg sm:flex-row sm:items-start sm:gap-4">

    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary">
      <Activity size={16} />
    </div>

    <div className="min-w-0 flex-1">

      <p className="text-sm font-semibold text-brand-dark">
        {title}
      </p>

      <p className="mt-1 text-xs leading-relaxed text-brand-muted">
        {description}
      </p>

      {asset && <AssetReference asset={asset} />}

    </div>

    <div className="flex shrink-0 items-center gap-1.5 text-[11px] text-brand-muted">
      <Clock3 size={12} />
      {time}
    </div>

  </div>
);

/* EMPTY STATE */

const EmptyState = ({ message }) => (
  <div className="empty-state">
    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-brand-bg text-brand-muted">
      <ClipboardList size={22} />
    </div>

    <p className="text-sm font-medium text-brand-muted">
      {message}
    </p>
  </div>
);

export default DashboardPage;
