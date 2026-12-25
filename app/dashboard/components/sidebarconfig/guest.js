
import {
  LayoutDashboard,
  BookMarked,
  ClipboardList,
  FileText,
  BarChart3,
  Award,
  ShoppingBag,
  CreditCard,
} from "lucide-react";

const guestSidebar = [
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
        label: "Study Materials",
        href: "/dashboard/admin/courses",
        icon: BookMarked,
        active: true,
      },
      {
        label: "Practice & Assessments",
        href: "/dashboard/assessments/mcq",
        icon: ClipboardList,
        active: true,
      },
      {
        label: "My Submissions",
        href: "/dashboard/assessments/submissions",
        icon: FileText,
        active: true,
      },
      {
        label: "My Results",
        href: "/dashboard/assessments/submissions",
        icon: BarChart3,
        active: true,
      },
      {
        label: "My Certificates",
        href: "/dashboard/assessments/submissions",
        icon: Award,
        active: true,
      },
    ],
  },
  {
    label: "Finance",
    active: true,
    items: [
      {
        label: "My Purchases",
        href: "/dashboard/3.finance/financialreports",
        icon: ShoppingBag,
        active: true,
      },
      {
        label: "Packages & Store",
        href: "/dashboard/3.finance/insitutebilling",
        icon: ShoppingBag,
        active: true,
      },
      {
        label: "Payments",
        href: "/dashboard/payments",
        icon: CreditCard,
        active: true,
      },
    ],
  },
];

export default guestSidebar;
