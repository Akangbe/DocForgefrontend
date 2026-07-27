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

const allNav: NavItem[] = [...primaryNav, ...secondaryNav, ...adminNav];

export interface Crumb {
  label: string;
  href?: string;
}

/**
 * Resolves a pathname to a breadcrumb trail by finding the most specific nav
 * entry that prefixes it. Matching on the longest prefix rather than on the
 * first path segment is what keeps nested admin routes (/admin/users/:id)
 * pointing at "Users" instead of at "Overview".
 *
 * Record ids are deliberately never rendered — a raw UUID in a breadcrumb is
 * noise, and the page header already carries the document's title.
 */
export function resolveCrumbs(pathname: string): Crumb[] {
  const match = allNav
    .filter(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
    )
    .sort((a, b) => b.href.length - a.href.length)[0];

  if (!match) return [];

  const crumbs: Crumb[] = [{ label: match.label, href: match.href }];
  const rest = pathname.slice(match.href.length).split("/").filter(Boolean);

  if (rest[0] === "new") crumbs.push({ label: "New" });
  else if (rest[0] === "success") crumbs.push({ label: "Confirmed" });
  else if (rest[0] === "failed") crumbs.push({ label: "Payment failed" });

  return crumbs;
}
