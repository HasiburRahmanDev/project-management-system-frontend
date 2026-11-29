import {
  Building2,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  type LucideIcon,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import type { Role } from "@/types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Omit to show to every role. */
  roles?: Role[];
}

export const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Workspace",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/tasks", label: "My tasks", icon: ListTodo },
      { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
      {
        href: "/dashboard/organizations",
        label: "Organizations",
        icon: Building2,
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        href: "/dashboard/my-projects",
        label: "Bookings & billing",
        icon: CreditCard,
      },
      { href: "/dashboard/profile", label: "Profile", icon: UserRound },
    ],
  },
  {
    title: "Administration",
    items: [
      {
        href: "/dashboard/admin",
        label: "Admin console",
        icon: ShieldCheck,
        roles: ["OWNER", "ADMIN"],
      },
    ],
  },
];
