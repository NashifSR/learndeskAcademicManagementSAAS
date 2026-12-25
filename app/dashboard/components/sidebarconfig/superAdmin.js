
import {
  LayoutDashboard,
  Users,
  Wallet,
  CreditCard,
  FileText,
  Layers,
  ShoppingBag,
  Building2,
  Sliders,
  School,
  Settings,
  ClipboardCheck,
  CalendarDays,
  MessageSquare,
  Award,
  TrendingUp,
  Receipt,
  IdCard,
  BedDouble,
  Library,
  FileQuestion,
  Ticket,
  Trophy,
  Medal,
  Send,
  Coins,
} from "lucide-react";

export const ROLES = {
  GUEST: "guest",
  STUDENT: "student",
  DATA_ENTRY: "data_entry_operator",
  INSTRUCTOR: "instructor",
  ACCOUNTANT: "accountant",
  HEAD_MASTER: "head_master",
  ADMIN: "admin",
  SUPER_ADMIN: "super_admin",
};

const ALL_STAFF = [
  ROLES.DATA_ENTRY,
  ROLES.INSTRUCTOR,
  ROLES.ACCOUNTANT,
  ROLES.HEAD_MASTER,
  ROLES.ADMIN,
  ROLES.SUPER_ADMIN,
];

const LEADERSHIP = [ROLES.HEAD_MASTER, ROLES.ADMIN, ROLES.SUPER_ADMIN];
const FINANCE_OPS = [ROLES.ACCOUNTANT, ...LEADERSHIP];

const ACADEMIC_STAFF = [
  ROLES.INSTRUCTOR,
  ROLES.DATA_ENTRY,
  ROLES.HEAD_MASTER,
  ROLES.ADMIN,
];

const uniqueRoles = (roles = []) => [...new Set(roles.filter(Boolean))];

const makeItem = ({ label, href, icon, roles = [], active = true }) => ({
  label,
  href,
  icon,
  roles: uniqueRoles([ROLES.SUPER_ADMIN, ...roles]),
  active,
});

const makeSection = ({ id, label, icon, active = true, items = [] }) => {
  const roles = uniqueRoles(items.flatMap((item) => item.roles || []));
  const hasActiveItem = items.some((item) => item.active !== false);

  return {
    id,
    label,
    icon,
    active: active && hasActiveItem,
    roles,
    items,
  };
};

export const adminSidebar = [
  // =========================================================================
  // STUDENTS & ADMISSIONS
  // =========================================================================
  makeSection({
    id: "stage-1-setup-onboarding",
    label: "Students & Admissions",
    icon: School,
    items: [
      makeItem({
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        roles: ALL_STAFF,
      }),
      makeItem({
        label: "Class Manager",
        href: "/dashboard/1.academymanagement/classmanager",
        icon: Layers,
        roles: ACADEMIC_STAFF,
      }),
      makeItem({
        label: "Pre-Enroll Students",
        href: "/dashboard/1.academymanagement/preenroll",
        icon: Users,
        roles: [ROLES.DATA_ENTRY, ROLES.HEAD_MASTER, ROLES.ADMIN],
      }),
      makeItem({
        label: "Admissions & Batches (ভর্তি)",
        href: "/dashboard/1.academymanagement/admissions",
        icon: Users,
        roles: [
          ROLES.DATA_ENTRY,
          ROLES.ACCOUNTANT,
          ROLES.HEAD_MASTER,
          ROLES.ADMIN,
        ],
      }),
      makeItem({
        label: "Enrolled Student Profiles",
        href: "/dashboard/1.academymanagement/studentprofiles",
        icon: Users,
        roles: ALL_STAFF,
      }),
      makeItem({
        label: "Class Routine (ক্লাস রুটিন)",
        href: "/dashboard/1.academymanagement/routine",
        icon: CalendarDays,
        roles: [ROLES.STUDENT, ...ACADEMIC_STAFF],
        active: false,
      }),
      makeItem({
        label: "Business Profile",
        href: "/dashboard/5.platformsettings/businessprofile",
        icon: School,
        roles: [ROLES.ADMIN],
      }),
    ],
  }),

  // =========================================================================
  // DAILY OPERATIONS
  // =========================================================================
  makeSection({
    id: "stage-2-daily-operations",
    label: "Daily Operations",
    icon: ClipboardCheck,
    items: [
      makeItem({
        label: "Attendance (হাজিরা)",
        href: "/dashboard/2.dailyops/attendance",
        icon: ClipboardCheck,
        roles: [ROLES.INSTRUCTOR, ROLES.DATA_ENTRY, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Fee Structure",
        href: "/dashboard/3.finance/feestructure",
        icon: FileText,
        roles: [ROLES.ACCOUNTANT, ROLES.HEAD_MASTER, ROLES.ADMIN],
      }),
      makeItem({
        label: "Record Bill Payment",
        href: "/dashboard/3.finance/recordpayment",
        icon: Receipt,
        roles: FINANCE_OPS,
      }),
      makeItem({
        label: "Payment History",
        href: "/dashboard/3.finance/paymenthistory",
        icon: Receipt,
        roles: FINANCE_OPS,
      }),
      makeItem({
        label: "SMS & Messaging (এসএমএস)",
        href: "/dashboard/2.dailyops/sms",
        icon: Send,
        roles: LEADERSHIP,
        active: false,
      }),
      makeItem({
        label: "Notices & Announcements (নোটিশ)",
        href: "/dashboard/4.institute/notices",
        icon: MessageSquare,
        roles: [ROLES.GUEST, ROLES.STUDENT, ...ALL_STAFF],
      }),
    ],
  }),

  // =========================================================================
  // ACADEMICS
  // =========================================================================
  makeSection({
    id: "stage-3-exams-academic-docs",
    label: "Academics",
    icon: Award,
    items: [
      makeItem({
        label: "Question Papers (প্রশ্নপত্র)",
        href: "/dashboard/3.academics/question-papers",
        icon: FileQuestion,
        roles: [ROLES.INSTRUCTOR, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Admit Cards (প্রবেশপত্র)",
        href: "/dashboard/3.academics/admit-cards",
        icon: Ticket,
        roles: [ROLES.DATA_ENTRY, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Results (রেজাল্ট)",
        href: "/dashboard/3.academics/results",
        icon: Trophy,
        roles: [ROLES.STUDENT, ROLES.INSTRUCTOR, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Merit List (মেধাতালিকা)",
        href: "/dashboard/3.academics/merit-list",
        icon: Medal,
        roles: [ROLES.STUDENT, ROLES.INSTRUCTOR, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Certificates & Testimonials (প্রশংসাপত্র)",
        href: "/dashboard/1.academymanagement/certificates",
        icon: Award,
        roles: ALL_STAFF,
      }),
    ],
  }),

  // =========================================================================
  // FINANCE & ADMINISTRATION
  // =========================================================================
  makeSection({
    id: "stage-4-staff-finance-backoffice",
    label: "Finance & Administration",
    icon: Wallet,
    items: [
      makeItem({
        label: "Staff Management",
        href: "/dashboard/4.institute/staffmanagement",
        icon: Users,
        roles: LEADERSHIP,
      }),
      makeItem({
        label: "Teacher Salary (শিক্ষকের বেতন)",
        href: "/dashboard/3.finance/teacher-salary",
        icon: Coins,
        roles: [ROLES.ACCOUNTANT, ROLES.ADMIN],
        active: false,
      }),
      makeItem({
        label: "Revenue Collection",
        href: "/dashboard/3.finance/revenuecollection",
        icon: Wallet,
        roles: FINANCE_OPS,
      }),
      makeItem({
        label: "Expenses & Payroll",
        href: "/dashboard/3.finance/expenses",
        icon: TrendingUp,
        roles: [ROLES.ACCOUNTANT, ROLES.ADMIN],
      }),
      makeItem({
        label: "Financial Reports",
        href: "/dashboard/3.finance/reports",
        icon: FileText,
        roles: FINANCE_OPS,
      }),
    ],
  }),

  // =========================================================================
  // ADDITIONAL MODULES
  // =========================================================================
  makeSection({
    id: "stage-5-optional-addons",
    label: "Additional Modules",
    icon: Layers,
    items: [
      makeItem({
        label: "ID Cards (আইডি কার্ড)",
        href: "/dashboard/5.addons/id-cards",
        icon: IdCard,
        roles: [ROLES.DATA_ENTRY, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Hostel (হোস্টেল)",
        href: "/dashboard/5.addons/hostel",
        icon: BedDouble,
        roles: [ROLES.ACCOUNTANT, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Library (লাইব্রেরি)",
        href: "/dashboard/5.addons/library",
        icon: Library,
        roles: [ROLES.INSTRUCTOR, ROLES.DATA_ENTRY, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Payment Gateways",
        href: "/dashboard/payments",
        icon: CreditCard,
        roles: [ROLES.ADMIN],
        active: false,
      }),
    ],
  }),

  // =========================================================================
  // PLATFORM SETTINGS
  // =========================================================================
  makeSection({
    id: "platform-system-controls",
    label: "Platform Settings",
    icon: Settings,
    items: [
      makeItem({
        label: "Platform Settings",
        href: "/dashboard/5.platformsettings/platformsettings",
        icon: Settings,
        roles: [],
        active: false,
      }),
      makeItem({
        label: "Roles & Permissions",
        href: "/dashboard/5.platformsettings/roles",
        icon: Sliders,
        roles: [],
        active: false,
      }),
      makeItem({
        label: "Audit Logs",
        href: "/dashboard/5.platformsettings/auditlogs",
        icon: Building2,
        roles: [],
        active: false,
      }),
      makeItem({
        label: "Subscription & Billing",
        href: "/dashboard/5.platformsettings/billing",
        icon: ShoppingBag,
        roles: [],
        active: false,
      }),
    ],
  }),
];

export function getBusinessHeader(businessProfile) {
  if (!businessProfile) {
    return {
      name: "No Business Profile",
      identifier: null,
    };
  }

  const data =
    businessProfile.data && typeof businessProfile.data === "object"
      ? businessProfile.data
      : businessProfile;

  const name =
    data.companyName ||
    data.institutionName ||
    data.name ||
    data.businessName ||
    "Untitled Institution";

  const identifier =
    businessProfile.identifier ||
    data.identifier ||
    businessProfile.id ||
    businessProfile._id ||
    null;

  return { name, identifier };
}

export function getSidebarByRole(userRole, options = {}) {
  const { includeInactive = false } = options;

  return adminSidebar
    .filter(
      (section) =>
        (includeInactive || section.active) &&
        section.roles.includes(userRole),
    )
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) =>
          (includeInactive || item.active) &&
          item.roles.includes(userRole),
      ),
    }))
    .filter((section) => section.items.length > 0);
}

export default adminSidebar;
