import {
  LayoutDashboard,
  Users,
  CreditCard,
  CalendarCheck,
  Wallet,
  // UserRoundCog,
  ChartNoAxesCombined,
  Settings,
  Dumbbell,
  UserRound,
} from "lucide-react";

const managementNav = [
  {
    label: "Overview",
    path: "/dashboard",
    icon: LayoutDashboard,
    roles: ["owner", "staff"],
    mobile: true,
    available: true,
  },
  {
    label: "Members",
    path: "/dashboard/members",
    icon: Users,
    roles: ["owner", "staff"],
    mobile: true,
    available: true,
  },
  {
    label: "Memberships",
    path: "/dashboard/memberships",
    icon: CreditCard,
    roles: ["owner", "staff"],
    available: true,
  },
  {
    label: "Attendance",
    path: "/dashboard/attendance",
    icon: CalendarCheck,
    roles: ["owner", "staff"],
    mobile: true,
    available: true,
  },
  {
    label: "Payments",
    path: "/dashboard/payments",
    icon: Wallet,
    roles: ["owner", "staff"],
    available: true,
  },
  // {
  //   label: "Staff",
  //   path: "/dashboard/staff",
  //   icon: UserRoundCog,
  //   roles: ["owner"],
  // },
  // {
  //   label: "Reports",
  //   path: "/dashboard/reports",
  //   icon: ChartNoAxesCombined,
  //   roles: ["owner"],
  // },
  {
    label: "Settings",
    path: "/dashboard/settings",
    icon: Settings,
    roles: ["owner", "staff"],
  },
];

const memberNav = [
  {
    label: "Overview",
    path: "/dashboard",
    icon: LayoutDashboard,
    roles: ["member"],
    mobile: true,
    available: true,
  },
  {
    label: "Membership",
    path: "/dashboard/my-membership",
    icon: CreditCard,
    roles: ["member"],
    mobile: true,
    available: true,
  },
  {
    label: "Attendance",
    path: "/dashboard/my-attendance",
    icon: CalendarCheck,
    roles: ["member"],
    mobile: true,
    available: true,
  },
  {
    label: "Payments",
    path: "/dashboard/my-payments",
    icon: Wallet,
    roles: ["member"],
    available: true,
  },
  {
    label: "Workouts",
    path: "/dashboard/workouts",
    icon: Dumbbell,
    roles: ["member"],
    // mobile: true,
  },
  {
    label: "Progress",
    path: "/dashboard/progress",
    icon: ChartNoAxesCombined,
    roles: ["member"],
  },
  {
    label: "Profile",
    path: "/dashboard/profile",
    icon: UserRound,
    roles: ["member"],
  },
];

export const getDashboardNav = (role) => {
  const navigation = role === "member" ? memberNav : managementNav;

  return navigation.filter((item) => item.roles.includes(role));
};

export const getMobileNav = (role) => {
  return getDashboardNav(role).filter((item) => item.mobile);
};
