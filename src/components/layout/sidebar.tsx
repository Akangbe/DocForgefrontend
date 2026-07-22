"use client";

import { primaryNav, secondaryNav, visibleAdminNav } from "@/components/layout/nav-config";
import { SidebarNavGroup } from "@/components/layout/sidebar-nav";
import { Logo } from "@/components/layout/logo";
import { useAuth } from "@/providers/auth-provider";

export function Sidebar() {
  const { user } = useAuth();
  const adminNavItems = visibleAdminNav(user?.role);

  return (
    <aside className="app-sidebar hidden w-64 shrink-0 border-r border-border bg-sidebar lg:flex lg:flex-col">
      <div className="flex h-14 items-center border-b border-border px-4">
        <Logo href="/dashboard" />
      </div>
      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <SidebarNavGroup items={primaryNav} />
        <SidebarNavGroup items={secondaryNav} label="Account" />
        {adminNavItems.length > 0 && (
          <SidebarNavGroup items={adminNavItems} label="Admin" />
        )}
      </div>
    </aside>
  );
}
