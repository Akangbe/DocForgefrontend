import {
  FileSearch2,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Mails,
  ScrollText,
  Settings,
  ShieldCheck,
  Sparkles,
  Users2,
  UserRound,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  superAdminOnly?: boolean;
}

export const primaryNav: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Resumes", href: "/resumes", icon: FileText },
  { label: "Cover Letters", href: "/cover-letters", icon: Mails },
  { label: "SOP Generator", href: "/sops", icon: GraduationCap },
  { label: "ATS Review", href: "/ats-review", icon: FileSearch2 },
];

export const secondaryNav: NavItem[] = [
  { label: "Profile", href: "/profile", icon: UserRound },
  { label: "Subscription", href: "/subscription", icon: Sparkles },
  { label: "Settings", href: "/settings", icon: Settings },
];

export const adminNav: NavItem[] = [
  { label: "Overview", href: "/admin", icon: ShieldCheck, superAdminOnly: true },
  { label: "Users", href: "/admin/users", icon: Users2 },
  { label: "Tenants", href: "/admin/tenants", icon: Sparkles, superAdminOnly: true },
  { label: "Audit Log", href: "/admin/audit-log", icon: ScrollText, superAdminOnly: true },
];

export function visibleAdminNav(role: string | undefined): NavItem[] {
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") return [];
  if (role === "SUPER_ADMIN") return adminNav;
  return adminNav.filter((item) => !item.superAdminOnly);
}
