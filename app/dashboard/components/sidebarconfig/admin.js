
import {
  LayoutDashboard,
  Users,
  Wallet,
  FileText,
  Layers,
  Building2,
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

const adminSidebar = [
  {
    label: "Academy Management",
    active: true,
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        active: true,
      },
      {
        label: "Class Manager",
        href: "/dashboard/1.academymanagement/classmanager",
        icon: Layers,
        active: true,
      },
      {
        label: "Learning Resources",
        href: "/dashboard/assetviewer",
        icon: FileText,
        active: true,
      },
      {
        label: "Pre-Enroll Students",
        href: "/dashboard/1.academymanagement/preenroll",
        icon: Users,
        active: true,
      },
      {
        label: "Admissions & Batches",
        href: "/dashboard/1.academymanagement/admissions",
        icon: Users,
        active: true,
      },
      {
        label: "Student Profiles",
        href: "/dashboard/1.academymanagement/studentprofiles",
        icon: Users,
        active: true,
      },
    ],
  },
  {
    label: "Finance",
    active: true,
    items: [
      {
        label: "Institute Dashboard",
        href: "/dashboard/3.finance/revenuecollection",
        icon: Wallet,
        active: true,
      },
    ],
  },
  {
    label: "Institute",
    active: true,
    items: [
      {
        label: "Institute Profile",
        href: "/dashboard/4.institute/instituteProfile",
        icon: Building2,
        active: true,
      },
      {
        label: "Staff Management",
        href: "/dashboard/4.institute/staffmanagement",
        icon: Users,
        active: true,
      },
    ],
  },
];

export default adminSidebar;
