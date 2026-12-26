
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
  UserPlus,
  Armchair,
  CalendarCheck,
  BookOpen,
  Phone,
  MessageCircleWarning,
  QrCode,
  Bell,
  GraduationCap,
  Bus,
  Headset,
} from "lucide-react";

// ============================================================
// ROUTES - CHANGE PAGE URLS HERE
// ============================================================

export const ROUTES = {
  // Dashboard
  DASHBOARD: "/dashboard",

  // Students & Admissions
  CLASS_MANAGER: "/dashboard/1.academymanagement/classmanager",
  PRE_ENROLL: "/dashboard/1.academymanagement/preenroll",
  ADMISSIONS: "/dashboard/1.academymanagement/admissions",
  ONLINE_ADMISSIONS: "/dashboard/1.academymanagement/onlineadmissions",
  STUDENT_PROFILES: "/dashboard/1.academymanagement/studentprofiles",
  ID_CARDS: "/dashboard/1.academymanagement/idcards",
  SEAT_PLAN: "/dashboard/1.academymanagement/seatplan",
  CERTIFICATES: "/dashboard/1.academymanagement/certificates",

  // Daily Operations
  ATTENDANCE: "/dashboard/2.dailyops/attendance",
  EXAM_ATTENDANCE: "/dashboard/2.dailyops/examattendance",
  QR_ATTENDANCE: "/dashboard/2.dailyops/qrattendance",
  AUTOMATIC_BELL: "/dashboard/2.dailyops/automaticbell",
  NOTICES: "/dashboard/2.dailyops/notices",

  // Academics
  CLASS_ROUTINE: "/dashboard/6.academics/routine",
  HOMEWORK: "/dashboard/6.academics/homework",
  QUESTION_PAPERS: "/dashboard/6.academics/questionpapers",
  ADMIT_CARDS: "/dashboard/6.academics/admitcards",
  RESULTS: "/dashboard/6.academics/results",
  MERIT_LIST: "/dashboard/6.academics/meritlist",
  ACADEMIC_PROMOTION: "/dashboard/6.academics/promotion",
  ACADEMIC_CALENDAR: "/dashboard/6.academics/calendar",

  // Finance & Administration
  STAFF_MANAGEMENT: "/dashboard/3.finance/staffmanagement",
  TEACHER_SALARY: "/dashboard/3.finance/teachersalary",
  TEACHER_LEAVE: "/dashboard/3.finance/teacherleave",
  FEE_STRUCTURE: "/dashboard/3.finance/feestructure",
  RECORD_PAYMENT: "/dashboard/3.finance/recordpayment",
  PAYMENT_HISTORY: "/dashboard/3.finance/paymenthistory",
  REVENUE_COLLECTION: "/dashboard/3.finance/revenuecollection",
  EXPENSES: "/dashboard/3.finance/expenses",
  FINANCIAL_REPORTS: "/dashboard/3.finance/reports",

  // Communication
  SMS: "/dashboard/7.communication/sms",
  INTERNAL_MESSAGING: "/dashboard/7.communication/messaging",
  VOICE_CALLS: "/dashboard/7.communication/voicecalls",
  COMPLAINTS: "/dashboard/7.communication/complaints",

  // Additional Modules
  HOSTEL: "/dashboard/5.addons/hostel",
  LIBRARY: "/dashboard/5.addons/library",
  TRANSPORT: "/dashboard/5.addons/transport",

  // Platform Settings
  BUSINESS_PROFILE: "/dashboard/5.platformsettings/businessprofile",
  PLATFORM_SETTINGS: "/dashboard/5.platformsettings/platformsettings",
  ROLES_PERMISSIONS: "/dashboard/5.platformsettings/roles",
  AUDIT_LOGS: "/dashboard/5.platformsettings/auditlogs",
  BILLING: "/dashboard/5.platformsettings/billing",
  PAYMENT_GATEWAYS: "/dashboard/payments",
  SUPPORT: "/dashboard/5.platformsettings/support",
};

// ============================================================
// ROLES
// ============================================================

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

// ============================================================
// ROLE GROUPS
// ============================================================

const ALL_STAFF = [
  ROLES.DATA_ENTRY,
  ROLES.INSTRUCTOR,
  ROLES.ACCOUNTANT,
  ROLES.HEAD_MASTER,
  ROLES.ADMIN,
  ROLES.SUPER_ADMIN,
];

const LEADERSHIP = [
  ROLES.HEAD_MASTER,
  ROLES.ADMIN,
  ROLES.SUPER_ADMIN,
];

const FINANCE_OPS = [ROLES.ACCOUNTANT, ...LEADERSHIP];

const ACADEMIC_STAFF = [
  ROLES.INSTRUCTOR,
  ROLES.DATA_ENTRY,
  ROLES.HEAD_MASTER,
  ROLES.ADMIN,
];

// ============================================================
// HELPERS
// ============================================================

const uniqueRoles = (roles = []) => [...new Set(roles.filter(Boolean))];

const makeItem = ({
  label,
  href,
  icon,
  roles = [],
  active = true,
}) => ({
  label,
  href,
  icon,
  roles: uniqueRoles([ROLES.SUPER_ADMIN, ...roles]),
  active,
});

const makeSection = ({
  id,
  label,
  icon,
  active = true,
  items = [],
}) => {
  const roles = uniqueRoles(
    items.flatMap((item) => item.roles || []),
  );

  const hasActiveItem = items.some(
    (item) => item.active !== false,
  );

  return {
    id,
    label,
    icon,
    active: active && hasActiveItem,
    roles,
    items,
  };
};

// ============================================================
// ADMIN SIDEBAR
// ============================================================

export const adminSidebar = [
  // ============================================================
  // DASHBOARD & STUDENTS
  // ============================================================

  makeSection({
    id: "stage-1-setup-onboarding",
    label: "Students & Admissions",
    icon: School,
    items: [
      makeItem({
        label: "Dashboard",
        href: ROUTES.DASHBOARD,
        icon: LayoutDashboard,
        roles: ALL_STAFF,
      }),
      makeItem({
        label: "Class Manager",
        href: ROUTES.CLASS_MANAGER,
        icon: Layers,
        roles: ACADEMIC_STAFF,
      }),
      makeItem({
        label: "Pre-Enroll Students",
        href: ROUTES.PRE_ENROLL,
        icon: Users,
        roles: [ROLES.DATA_ENTRY, ROLES.HEAD_MASTER, ROLES.ADMIN],
      }),
      makeItem({
        label: "Batch Admissions",
        href: ROUTES.ADMISSIONS,
        icon: UserPlus,
        roles: [
          ROLES.DATA_ENTRY,
          ROLES.ACCOUNTANT,
          ROLES.HEAD_MASTER,
          ROLES.ADMIN,
        ],
      }),
      makeItem({
        label: "Online Admission Applications",
        href: ROUTES.ONLINE_ADMISSIONS,
        icon: FileText,
        roles: [ROLES.DATA_ENTRY, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Enrolled Student Profiles",
        href: ROUTES.STUDENT_PROFILES,
        icon: Users,
        roles: ALL_STAFF,
        active: true,
      }),
      makeItem({
        label: "ID Cards (আইডি কার্ড)",
        href: ROUTES.ID_CARDS,
        icon: IdCard,
        roles: [ROLES.DATA_ENTRY, ...LEADERSHIP],
        active: true,
      }),
      makeItem({
        label: "Seat Plan",
        href: ROUTES.SEAT_PLAN,
        icon: Armchair,
        roles: [ROLES.DATA_ENTRY, ...LEADERSHIP],
        active: true,
      }),
    ],
  }),

  // ============================================================
  // DAILY OPERATIONS & ATTENDANCE
  // ============================================================

  makeSection({
    id: "stage-2-daily-operations",
    label: "Daily Operations",
    icon: ClipboardCheck,
    items: [
      makeItem({
        label: "Attendance (হাজিরা)",
        href: ROUTES.ATTENDANCE,
        icon: ClipboardCheck,
        roles: [ROLES.INSTRUCTOR, ROLES.DATA_ENTRY, ...LEADERSHIP],
        active: true,
      }),
      makeItem({
        label: "Exam Attendance Sheet",
        href: ROUTES.EXAM_ATTENDANCE,
        icon: CalendarCheck,
        roles: [ROLES.DATA_ENTRY, ROLES.INSTRUCTOR, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "QR Attendance",
        href: ROUTES.QR_ATTENDANCE,
        icon: QrCode,
        roles: [ROLES.INSTRUCTOR, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Automatic Bell",
        href: ROUTES.AUTOMATIC_BELL,
        icon: Bell,
        roles: LEADERSHIP,
        active: false,
      }),
      makeItem({
        label: "Notices & Announcements (নোটিশ)",
        href: ROUTES.NOTICES,
        icon: MessageSquare,
        roles: [ROLES.GUEST, ROLES.STUDENT, ...ALL_STAFF],
      }),
    ],
  }),

  // ============================================================
  // ACADEMICS
  // ============================================================

  makeSection({
    id: "stage-3-academics",
    label: "Academics",
    icon: Award,
    items: [
      makeItem({
        label: "Class Routine (ক্লাস রুটিন)",
        href: ROUTES.CLASS_ROUTINE,
        icon: CalendarDays,
        roles: [ROLES.STUDENT, ...ACADEMIC_STAFF],
        active: false,
      }),
      makeItem({
        label: "Homework & Diary",
        href: ROUTES.HOMEWORK,
        icon: BookOpen,
        roles: [ROLES.STUDENT, ROLES.INSTRUCTOR, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Question Papers (প্রশ্নপত্র)",
        href: ROUTES.QUESTION_PAPERS,
        icon: FileQuestion,
        roles: [ROLES.INSTRUCTOR, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Admit Cards (প্রবেশপত্র)",
        href: ROUTES.ADMIT_CARDS,
        icon: Ticket,
        roles: [ROLES.DATA_ENTRY, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Results (রেজাল্ট)",
        href: ROUTES.RESULTS,
        icon: Trophy,
        roles: [ROLES.STUDENT, ROLES.INSTRUCTOR, ...LEADERSHIP],
        active: true,
      }),
      makeItem({
        label: "Merit List (মেধাতালিকা)",
        href: ROUTES.MERIT_LIST,
        icon: Medal,
        roles: [ROLES.STUDENT, ROLES.INSTRUCTOR, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Certificates & Testimonials (প্রশংসাপত্র)",
        href: ROUTES.CERTIFICATES,
        icon: Award,
        roles: ALL_STAFF,
      }),
      makeItem({
        label: "Academic Promotion",
        href: ROUTES.ACADEMIC_PROMOTION,
        icon: GraduationCap,
        roles: LEADERSHIP,
        active: false,
      }),
      makeItem({
        label: "Academic Calendar",
        href: ROUTES.ACADEMIC_CALENDAR,
        icon: CalendarDays,
        roles: [ROLES.STUDENT, ...ALL_STAFF],
        active: false,
      }),
    ],
  }),

  // ============================================================
  // FINANCE & ADMINISTRATION
  // ============================================================

  makeSection({
    id: "stage-4-staff-finance-backoffice",
    label: "Finance & Administration",
    icon: Wallet,
    items: [
      makeItem({
        label: "Staff Management",
        href: ROUTES.STAFF_MANAGEMENT,
        icon: Users,
        roles: LEADERSHIP,
      }),
      makeItem({
        label: "Teacher Salary (শিক্ষকের বেতন)",
        href: ROUTES.TEACHER_SALARY,
        icon: Coins,
        roles: [ROLES.ACCOUNTANT, ROLES.ADMIN],
        active: false,
      }),
      makeItem({
        label: "Teacher Leave",
        href: ROUTES.TEACHER_LEAVE,
        icon: CalendarCheck,
        roles: [ROLES.INSTRUCTOR, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Fee Structure",
        href: ROUTES.FEE_STRUCTURE,
        icon: FileText,
        roles: [ROLES.ACCOUNTANT, ROLES.HEAD_MASTER, ROLES.ADMIN],
      }),
      makeItem({
        label: "Record Bill Payment",
        href: ROUTES.RECORD_PAYMENT,
        icon: Receipt,
        roles: FINANCE_OPS,
      }),
      makeItem({
        label: "Payment History",
        href: ROUTES.PAYMENT_HISTORY,
        icon: Receipt,
        roles: FINANCE_OPS,
      }),
      makeItem({
        label: "Revenue Collection",
        href: ROUTES.REVENUE_COLLECTION,
        icon: Wallet,
        roles: FINANCE_OPS,
      }),
      makeItem({
        label: "Expenses & Payroll",
        href: ROUTES.EXPENSES,
        icon: TrendingUp,
        roles: [ROLES.ACCOUNTANT, ROLES.ADMIN],
      }),
      makeItem({
        label: "Financial Reports",
        href: ROUTES.FINANCIAL_REPORTS,
        icon: FileText,
        roles: FINANCE_OPS,
      }),
    ],
  }),

  // ============================================================
  // COMMUNICATION
  // ============================================================

  makeSection({
    id: "stage-5-communication",
    label: "Communication",
    icon: MessageSquare,
    items: [
      makeItem({
        label: "SMS & Messaging (এসএমএস)",
        href: ROUTES.SMS,
        icon: Send,
        roles: LEADERSHIP,
        active: false,
      }),
      makeItem({
        label: "Internal Messaging",
        href: ROUTES.INTERNAL_MESSAGING,
        icon: MessageSquare,
        roles: ALL_STAFF,
        active: false,
      }),
      makeItem({
        label: "Voice Call History",
        href: ROUTES.VOICE_CALLS,
        icon: Phone,
        roles: LEADERSHIP,
        active: false,
      }),
      makeItem({
        label: "Complaint Box",
        href: ROUTES.COMPLAINTS,
        icon: MessageCircleWarning,
        roles: [ROLES.STUDENT, ROLES.GUEST, ...LEADERSHIP],
        active: false,
      }),
    ],
  }),

  // ============================================================
  // ADDITIONAL MODULES
  // ============================================================

  makeSection({
    id: "stage-6-optional-addons",
    label: "Additional Modules",
    icon: Layers,
    items: [
      makeItem({
        label: "Hostel (হোস্টেল)",
        href: ROUTES.HOSTEL,
        icon: BedDouble,
        roles: [ROLES.ACCOUNTANT, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Library (লাইব্রেরি)",
        href: ROUTES.LIBRARY,
        icon: Library,
        roles: [ROLES.INSTRUCTOR, ROLES.DATA_ENTRY, ...LEADERSHIP],
        active: false,
      }),
      makeItem({
        label: "Transport",
        href: ROUTES.TRANSPORT,
        icon: Bus,
        roles: LEADERSHIP,
        active: false,
      }),
    ],
  }),

  // ============================================================
  // PLATFORM SETTINGS
  // ============================================================

  makeSection({
    id: "platform-system-controls",
    label: "Platform Settings",
    icon: Settings,
    items: [
      makeItem({
        label: "Business Profile",
        href: ROUTES.BUSINESS_PROFILE,
        icon: School,
        roles: [ROLES.ADMIN],
      }),
      makeItem({
        label: "Platform Settings",
        href: ROUTES.PLATFORM_SETTINGS,
        icon: Settings,
        roles: [],
        active: false,
      }),
      makeItem({
        label: "Roles & Permissions",
        href: ROUTES.ROLES_PERMISSIONS,
        icon: Sliders,
        roles: [],
        active: false,
      }),
      makeItem({
        label: "Audit Logs",
        href: ROUTES.AUDIT_LOGS,
        icon: Building2,
        roles: [],
        active: false,
      }),
      makeItem({
        label: "Subscription & Billing",
        href: ROUTES.BILLING,
        icon: ShoppingBag,
        roles: [],
        active: false,
      }),
      makeItem({
        label: "Payment Gateways",
        href: ROUTES.PAYMENT_GATEWAYS,
        icon: CreditCard,
        roles: [ROLES.ADMIN],
        active: false,
      }),
      makeItem({
        label: "Support",
        href: ROUTES.SUPPORT,
        icon: Headset,
        roles: ALL_STAFF,
        active: false,
      }),
    ],
  }),
];

// ============================================================
// BUSINESS HEADER
// ============================================================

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

// ============================================================
// SIDEBAR BY ROLE
// ============================================================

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
