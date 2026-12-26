
"use client";

import React, { useContext, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  Clock,
  Edit3,
  Eye,
  X,
  RefreshCw,
  Loader2,
  AlertCircle,
  BriefcaseBusiness,
  Phone,
  Mail,
  Wallet,
  Filter,
} from "lucide-react";

import useAssets from "@/API/useAssets";
import AssetForm from "@/API/ui/AssetForm";
import { AuthContext } from "@/Auth/context/AuthContext";

// ============================================================
// CONSTANTS
// ============================================================

const STAFF_FIELDS = [
  {
    name: "employeeCode",
    label: "Employee ID",
    type: "text",
    placeholder: "e.g. EMP-001",
    description: "Use a unique ID for each staff member.",
  },
  {
    name: "fullName",
    label: "Full Name",
    type: "text",
    required: true,
    placeholder: "Enter full name",
  },
  {
    name: "photo",
    label: "Profile Photo",
    type: "image",
    accept: "image/*",
  },
  {
    name: "phone",
    label: "Phone Number",
    type: "tel",
    required: true,
    placeholder: "01XXXXXXXXX",
  },
  {
    name: "email",
    label: "Email Address",
    type: "email",
    placeholder: "name@example.com",
  },
  {
    name: "gender",
    label: "Gender",
    type: "select",
    options: ["Male", "Female", "Other"],
  },
  {
    name: "dateOfBirth",
    label: "Date of Birth",
    type: "date",
  },
  {
    name: "address",
    label: "Present Address",
    type: "textarea",
    rows: 2,
  },
  {
    name: "department",
    label: "Department",
    type: "select",
    options: [
      "Administration",
      "Academic",
      "Accounts",
      "IT",
      "Operations",
      "Support",
      "Other",
    ],
  },
  {
    name: "designation",
    label: "Job Title / Designation",
    type: "text",
    required: true,
    placeholder: "e.g. Teacher, Accountant, Office Assistant",
  },
  {
    name: "employmentType",
    label: "Employment Type",
    type: "select",
    required: true,
    options: [
      { label: "Permanent", value: "permanent" },
      { label: "Contract", value: "contract" },
      { label: "Part-time", value: "part_time" },
      { label: "Temporary", value: "temporary" },
      { label: "Volunteer", value: "volunteer" },
    ],
  },
  {
    name: "joiningDate",
    label: "Joining Date",
    type: "date",
    required: true,
  },
  {
    name: "employmentStatus",
    label: "Employment Status",
    type: "select",
    required: true,
    options: [
      { label: "Active", value: "active" },
      { label: "On Leave", value: "on_leave" },
      { label: "Inactive", value: "inactive" },
      { label: "Terminated", value: "terminated" },
    ],
    defaultValue: "active",
  },
  {
    name: "reportingTo",
    label: "Reports To",
    type: "text",
    placeholder: "Name of supervisor / manager",
  },
  {
    name: "basicSalary",
    label: "Basic Salary (৳)",
    type: "number",
    min: 0,
    defaultValue: 0,
  },
  {
    name: "allowances",
    label: "Monthly Allowances (৳)",
    type: "number",
    min: 0,
    defaultValue: 0,
  },
  {
    name: "deductions",
    label: "Monthly Deductions (৳)",
    type: "number",
    min: 0,
    defaultValue: 0,
  },
  {
    name: "salaryPaymentMethod",
    label: "Preferred Salary Payment Method",
    type: "select",
    options: [
      { label: "Cash", value: "cash" },
      { label: "Bank Transfer", value: "bank" },
      { label: "Mobile Banking", value: "mobile_banking" },
    ],
  },
  {
    name: "bankOrWallet",
    label: "Bank / Mobile Banking Provider",
    type: "text",
    placeholder: "e.g. bKash, Nagad, Bank name",
  },
  {
    name: "paymentAccount",
    label: "Account Number",
    type: "text",
    placeholder: "Bank or mobile banking account number",
  },
  {
    name: "emergencyContactName",
    label: "Emergency Contact Name",
    type: "text",
  },
  {
    name: "emergencyContactPhone",
    label: "Emergency Contact Phone",
    type: "tel",
  },
  {
    name: "notes",
    label: "Additional Notes",
    type: "textarea",
    rows: 3,
  },
];

const SYSTEM_ROLES = [
  { label: "No system access", value: "none" },
  { label: "Instructor", value: "instructor" },
  { label: "Accountant", value: "accountant" },
  { label: "Manager", value: "manager" },
  { label: "Institute Admin", value: "institute_admin" },
];

const EMPTY_STAFF = {
  employeeCode: "",
  fullName: "",
  photo: "",
  phone: "",
  email: "",
  gender: "",
  dateOfBirth: "",
  address: "",
  department: "",
  designation: "",
  employmentType: "permanent",
  joiningDate: "",
  employmentStatus: "active",
  reportingTo: "",
  basicSalary: 0,
  allowances: 0,
  deductions: 0,
  salaryPaymentMethod: "cash",
  bankOrWallet: "",
  paymentAccount: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  notes: "",
  systemRole: "none",
};

// ============================================================
// HELPERS
// ============================================================

const getId = (item) => item?.id || item?._id || null;

const formatMoney = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const getNetSalary = (staff) => {
  const data = staff?.data || {};

  return (
    Number(data.basicSalary || 0) +
    Number(data.allowances || 0) -
    Number(data.deductions || 0)
  );
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getStatusLabel = (status) => {
  const labels = {
    active: "Active",
    on_leave: "On Leave",
    inactive: "Inactive",
    terminated: "Terminated",
  };

  return labels[status] || "Unknown";
};

const getStatusClasses = (status) => {
  const classes = {
    active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    on_leave: "bg-amber-50 text-amber-700 ring-amber-600/20",
    inactive: "bg-zinc-100 text-zinc-600 ring-zinc-500/20",
    terminated: "bg-red-50 text-red-700 ring-red-600/20",
  };

  return classes[status] || classes.inactive;
};

const getInitials = (name) =>
  String(name || "S")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

// ============================================================
// SMALL COMPONENTS
// ============================================================

const StatCard = ({ title, value, description, icon: Icon }) => (
  <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-medium text-zinc-500">{title}</p>
        <p className="mt-2 text-2xl font-bold tracking-tight text-zinc-950">
          {value}
        </p>
        <p className="mt-1 text-[11px] text-zinc-400">{description}</p>
      </div>

      <div className="rounded-lg bg-zinc-100 p-2.5 text-zinc-700">
        <Icon size={19} />
      </div>
    </div>
  </div>
);

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${getStatusClasses(
      status
    )}`}
  >
    {getStatusLabel(status)}
  </span>
);

// ============================================================
// STAFF PROFILE MODAL
// ============================================================

const StaffProfileModal = ({ staff, onClose, onEdit }) => {
  if (!staff) return null;

  const data = staff.data || {};
  const salary = getNetSalary(staff);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-200 bg-white px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-zinc-950">
              Staff Profile
            </h2>
            <p className="text-xs text-zinc-500">
              Employee information and employment details
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5">
          <div className="flex flex-col gap-4 border-b border-zinc-100 pb-5 sm:flex-row sm:items-center">
            {data.photo ? (
              <img
                src={
                  typeof data.photo === "string"
                    ? data.photo
                    : data.photo?.secure_url || data.photo?.url
                }
                alt={data.fullName}
                className="h-20 w-20 rounded-2xl border border-zinc-200 object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-zinc-100 text-xl font-bold text-zinc-500">
                {getInitials(data.fullName)}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h3 className="text-xl font-bold text-zinc-950">
                {data.fullName || "Unnamed staff member"}
              </h3>

              <p className="mt-1 text-sm text-zinc-500">
                {data.designation || "No designation"}
                {data.department ? ` · ${data.department}` : ""}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StatusBadge status={data.employmentStatus} />

                {data.employeeCode && (
                  <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-600">
                    {data.employeeCode}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onEdit(staff)}
              className="flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              <Edit3 size={14} />
              Edit Profile
            </button>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <ProfileSection title="Personal Information" icon={Users}>
              <ProfileItem label="Phone" value={data.phone} />
              <ProfileItem label="Email" value={data.email} />
              <ProfileItem label="Gender" value={data.gender} />
              <ProfileItem
                label="Date of Birth"
                value={formatDate(data.dateOfBirth)}
              />
              <ProfileItem label="Address" value={data.address} />
            </ProfileSection>

            <ProfileSection
              title="Employment Information"
              icon={BriefcaseBusiness}
            >
              <ProfileItem label="Department" value={data.department} />
              <ProfileItem label="Designation" value={data.designation} />
              <ProfileItem
                label="Employment Type"
                value={data.employmentType?.replace("_", " ")}
              />
              <ProfileItem
                label="Joining Date"
                value={formatDate(data.joiningDate)}
              />
              <ProfileItem label="Reports To" value={data.reportingTo} />
              <ProfileItem
                label="System Role"
                value={
                  SYSTEM_ROLES.find(
                    (role) => role.value === data.systemRole
                  )?.label || "No system access"
                }
              />
            </ProfileSection>

            <ProfileSection title="Salary Information" icon={Wallet}>
              <ProfileItem
                label="Basic Salary"
                value={formatMoney(data.basicSalary)}
              />
              <ProfileItem
                label="Allowances"
                value={formatMoney(data.allowances)}
              />
              <ProfileItem
                label="Deductions"
                value={formatMoney(data.deductions)}
              />
              <ProfileItem
                label="Net Monthly Salary"
                value={formatMoney(salary)}
                strong
              />
              <ProfileItem
                label="Payment Method"
                value={data.salaryPaymentMethod?.replace("_", " ")}
              />
              <ProfileItem label="Bank / Wallet" value={data.bankOrWallet} />
            </ProfileSection>

            <ProfileSection title="Emergency Contact" icon={Phone}>
              <ProfileItem
                label="Contact Name"
                value={data.emergencyContactName}
              />
              <ProfileItem
                label="Contact Phone"
                value={data.emergencyContactPhone}
              />
            </ProfileSection>
          </div>

          {data.notes && (
            <div className="mt-5 rounded-xl border border-zinc-200 p-4">
              <h4 className="text-xs font-bold text-zinc-800">
                Additional Notes
              </h4>
              <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-600">
                {data.notes}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ProfileSection = ({ title, icon: Icon, children }) => (
  <section className="rounded-xl border border-zinc-200 p-4">
    <h4 className="mb-3 flex items-center gap-2 text-xs font-bold text-zinc-800">
      <Icon size={15} className="text-zinc-500" />
      {title}
    </h4>

    <div className="space-y-3">{children}</div>
  </section>
);

const ProfileItem = ({ label, value, strong = false }) => (
  <div className="flex items-start justify-between gap-3 text-xs">
    <span className="shrink-0 text-zinc-500">{label}</span>
    <span
      className={`text-right capitalize ${
        strong
          ? "font-bold text-zinc-950"
          : "font-medium text-zinc-800"
      }`}
    >
      {value || "—"}
    </span>
  </div>
);

// ============================================================
// STAFF FORM MODAL
// ============================================================

const StaffFormModal = ({
  staff,
  user,
  onClose,
  onSuccess,
}) => {
  const isEditing = Boolean(staff);

  const existingMetadata = staff
    ? {
        ownerId: staff.ownerId || user?.uid || null,
        ownerEmail:
          staff.ownerEmail || user?.email?.toLowerCase().trim() || null,
        type: "staff",
        businessType: staff.businessType || "madrasa",
        access: staff.access || [],
        businessProfileId: staff.businessProfileId || null,
        createdAt: staff.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    : {
        ownerId: user?.uid || null,
        ownerEmail: user?.email?.toLowerCase().trim() || null,
        type: "staff",
        businessType: "madrasa",
        access: user?.email
          ? [
              {
                email: user.email.toLowerCase().trim(),
                role: "owner",
              },
            ]
          : [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

  const fields = useMemo(
    () => [
      ...STAFF_FIELDS,
      {
        name: "systemRole",
        label: "System Access Role",
        type: "select",
        options: SYSTEM_ROLES,
        defaultValue: "none",
        description:
          "This records the intended access role. It does not independently grant permissions.",
      },
    ],
    []
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-200 bg-white px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-zinc-950">
              {isEditing ? "Update Staff Member" : "Add Staff Member"}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              {isEditing
                ? "Update employee information and employment details."
                : "Create a staff record for your institution."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5">
          <AssetForm
            key={getId(staff) || "new-staff"}
            assetId={getId(staff)}
            fields={fields}
            initialValues={staff?.data || EMPTY_STAFF}
            metadata={existingMetadata}
            submitLabel={isEditing ? "Save Changes" : "Create Staff Record"}
            cancelLabel="Cancel"
            onCancel={onClose}
            onSuccess={onSuccess}
          />
        </div>
      </div>
    </div>
  );
};

// ============================================================
// MAIN COMPONENT
// ============================================================

const StaffManagement = () => {
  const { user, loading: authLoading } = useContext(AuthContext);

  const {
    assets: staffMembers,
    loading,
    error,
    getAssets,
  } = useAssets({
    type: "staff",
    sort: {
      createdAt: -1,
    },
    pagination: {
      page: 1,
      limit: 100,
    },
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [viewingStaff, setViewingStaff] = useState(null);

  // ----------------------------------------------------------
  // DERIVED DATA
  // ----------------------------------------------------------

  const departments = useMemo(() => {
    const values = staffMembers
      .map((staff) => staff.data?.department)
      .filter(Boolean);

    return [...new Set(values)].sort();
  }, [staffMembers]);

  const stats = useMemo(() => {
    const active = staffMembers.filter(
      (staff) => staff.data?.employmentStatus === "active"
    ).length;

    const onLeave = staffMembers.filter(
      (staff) => staff.data?.employmentStatus === "on_leave"
    ).length;

    const monthlySalary = staffMembers
      .filter(
        (staff) =>
          !["inactive", "terminated"].includes(
            staff.data?.employmentStatus
          )
      )
      .reduce((total, staff) => total + getNetSalary(staff), 0);

    return {
      total: staffMembers.length,
      active,
      onLeave,
      monthlySalary,
    };
  }, [staffMembers]);

  const filteredStaff = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return staffMembers.filter((staff) => {
      const data = staff.data || {};

      const matchesSearch =
        !query ||
        [
          data.fullName,
          data.employeeCode,
          data.phone,
          data.email,
          data.designation,
          data.department,
        ].some((value) =>
          String(value || "").toLowerCase().includes(query)
        );

      const matchesStatus =
        statusFilter === "all" ||
        data.employmentStatus === statusFilter;

      const matchesDepartment =
        departmentFilter === "all" ||
        data.department === departmentFilter;

      return matchesSearch && matchesStatus && matchesDepartment;
    });
  }, [
    staffMembers,
    searchTerm,
    statusFilter,
    departmentFilter,
  ]);

  // ----------------------------------------------------------
  // ACTIONS
  // ----------------------------------------------------------

  const openCreateForm = () => {
    setSelectedStaff(null);
    setShowForm(true);
  };

  const openEditForm = (staff) => {
    setViewingStaff(null);
    setSelectedStaff(staff);
    setShowForm(true);
  };

  const handleFormSuccess = async () => {
    await getAssets();
    setShowForm(false);
    setSelectedStaff(null);
  };

  const handleRefresh = async () => {
    try {
      await getAssets();
    } catch {
      // Error is exposed by useAssets.
    }
  };

  // ----------------------------------------------------------
  // LOADING
  // ----------------------------------------------------------

  if (authLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 className="animate-spin text-zinc-500" size={24} />
      </div>
    );
  }

  // ----------------------------------------------------------
  // PAGE
  // ----------------------------------------------------------

  return (
    <div className="w-full min-w-0 space-y-5 px-4 py-5 pb-10 sm:px-5 lg:px-6">
      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-zinc-900 p-2 text-white">
              <Users size={19} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-zinc-950">
                Staff Management
              </h1>
              <p className="text-xs text-zinc-500">
                Manage employees, roles, employment and salary information.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            className="flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-zinc-800"
          >
            <Plus size={15} />
            Add Staff
          </button>
        </div>
      </div>

      {/* ERROR */}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>
            Unable to load staff records. Please refresh and try again.
          </span>
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Staff"
          value={stats.total}
          description="All registered staff members"
          icon={Users}
        />

        <StatCard
          title="Active Staff"
          value={stats.active}
          description="Currently working"
          icon={UserCheck}
        />

        <StatCard
          title="On Leave"
          value={stats.onLeave}
          description="Currently on leave"
          icon={Clock}
        />

        <StatCard
          title="Monthly Salary Commitment"
          value={formatMoney(stats.monthlySalary)}
          description="Based on current staff salary records"
          icon={Wallet}
        />
      </div>

      {/* FILTERS */}

      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by name, employee ID, phone, designation..."
              className="w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-zinc-900"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Filter
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
              />

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full min-w-[150px] rounded-lg border border-zinc-300 bg-white py-2.5 pl-8 pr-3 text-xs font-medium text-zinc-700 outline-none focus:border-zinc-900"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="on_leave">On Leave</option>
                <option value="inactive">Inactive</option>
                <option value="terminated">Terminated</option>
              </select>
            </div>

            <select
              value={departmentFilter}
              onChange={(event) =>
                setDepartmentFilter(event.target.value)
              }
              className="min-w-[160px] rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-xs font-medium text-zinc-700 outline-none focus:border-zinc-900"
            >
              <option value="all">All Departments</option>
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500">
          <span>
            Showing {filteredStaff.length} of {staffMembers.length} staff members
          </span>

          {(searchTerm ||
            statusFilter !== "all" ||
            departmentFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("all");
                setDepartmentFilter("all");
              }}
              className="font-semibold text-zinc-800 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* STAFF TABLE */}

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
          <div>
            <h2 className="text-sm font-bold text-zinc-900">
              Staff Directory
            </h2>
            <p className="mt-0.5 text-[11px] text-zinc-500">
              Employee records and current employment status
            </p>
          </div>

          <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-[10px] font-semibold text-zinc-600">
            {filteredStaff.length} records
          </span>
        </div>

        {loading && staffMembers.length === 0 ? (
          <div className="flex min-h-[220px] items-center justify-center gap-2 text-sm text-zinc-500">
            <Loader2 size={18} className="animate-spin" />
            Loading staff records...
          </div>
        ) : filteredStaff.length === 0 ? (
          <div className="flex min-h-[250px] flex-col items-center justify-center px-5 text-center">
            <div className="rounded-2xl bg-zinc-100 p-4 text-zinc-400">
              <Users size={27} />
            </div>

            <h3 className="mt-4 text-sm font-bold text-zinc-800">
              {staffMembers.length === 0
                ? "No staff members yet"
                : "No matching staff members"}
            </h3>

            <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">
              {staffMembers.length === 0
                ? "Add your first staff member to start building your staff directory."
                : "Try changing your search term or filters."}
            </p>

            {staffMembers.length === 0 && (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-4 flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                <Plus size={14} />
                Add First Staff Member
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-zinc-50">
                <tr className="border-b border-zinc-200 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  <th className="px-4 py-3">Staff Member</th>
                  <th className="px-4 py-3">Designation</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Joining Date</th>
                  <th className="px-4 py-3">Monthly Salary</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-100">
                {filteredStaff.map((staff) => {
                  const data = staff.data || {};

                  return (
                    <tr
                      key={getId(staff)}
                      className="transition hover:bg-zinc-50/80"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {data.photo ? (
                            <img
                              src={
                                typeof data.photo === "string"
                                  ? data.photo
                                  : data.photo?.secure_url || data.photo?.url
                              }
                              alt=""
                              className="h-9 w-9 rounded-full border border-zinc-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-bold text-zinc-600">
                              {getInitials(data.fullName)}
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-zinc-900">
                              {data.fullName || "Unnamed staff"}
                            </p>
                            <p className="mt-0.5 text-[10px] text-zinc-500">
                              {data.employeeCode || "No employee ID"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <p className="text-xs font-medium text-zinc-800">
                          {data.designation || "—"}
                        </p>
                        <p className="mt-0.5 text-[10px] text-zinc-500">
                          {data.department || "No department"}
                        </p>
                      </td>

                      <td className="px-4 py-3">
                        <p className="flex items-center gap-1.5 text-xs text-zinc-700">
                          <Phone size={11} className="text-zinc-400" />
                          {data.phone || "—"}
                        </p>
                        {data.email && (
                          <p className="mt-1 flex items-center gap-1.5 text-[10px] text-zinc-500">
                            <Mail size={11} className="text-zinc-400" />
                            {data.email}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3 text-xs text-zinc-600">
                        {formatDate(data.joiningDate)}
                      </td>

                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-zinc-900">
                          {formatMoney(getNetSalary(staff))}
                        </p>
                        <p className="mt-0.5 text-[10px] text-zinc-500">
                          Net monthly
                        </p>
                      </td>

                      <td className="px-4 py-3">
                        <StatusBadge status={data.employmentStatus} />
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            title="View profile"
                            onClick={() => setViewingStaff(staff)}
                            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            type="button"
                            title="Edit staff"
                            onClick={() => openEditForm(staff)}
                            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                          >
                            <Edit3 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODALS */}

      {showForm && (
        <StaffFormModal
          staff={selectedStaff}
          user={user}
          onClose={() => {
            setShowForm(false);
            setSelectedStaff(null);
          }}
          onSuccess={handleFormSuccess}
        />
      )}

      {viewingStaff && (
        <StaffProfileModal
          staff={viewingStaff}
          onClose={() => setViewingStaff(null)}
          onEdit={openEditForm}
        />
      )}
    </div>
  );
};

export default StaffManagement;
  