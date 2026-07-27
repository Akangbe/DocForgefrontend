"use client";

import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  primaryNav,
  secondaryNav,
  visibleAdminNav,
} from "@/components/layout/nav-config";
import { SidebarNavGroup } from "@/components/layout/sidebar-nav";
import { Logo } from "@/components/layout/logo";
import { PlanBadge } from "@/components/shared/status-badge";
import { useSubscription } from "@/features/subscription/hooks";
import { useAuth } from "@/providers/auth-provider";

export function Sidebar() {
  const { user } = useAuth();
  const adminNavItems = visibleAdminNav(user?.role);

  return (
    <aside className="app-sidebar hidden w-60 shrink-0 flex-col border-r border-line bg-sidebar lg:flex">
      <div className="flex h-14 shrink-0 items-center border-b border-line px-4">
        <Logo href="/dashboard" />
      </div>

      {/* The primary create action lives above the nav, not buried in a page
          toolbar. It is the thing users come here to do. */}
      <div className="px-3 pt-4">
        <Button asChild size="lg" className="w-full justify-start">
          <Link href="/resumes/new">
            <Plus className="size-4" />
            New resume
          </Link>
        </Button>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <SidebarNavGroup items={primaryNav} />
        <SidebarNavGroup items={secondaryNav} label="Account" />
        {adminNavItems.length > 0 && (
          <SidebarNavGroup items={adminNavItems} label="Admin" />
        )}
      </nav>

      <PlanFooter />
    </aside>
  );
}

/**
 * A persistent plan indicator. Every serious product keeps account state
 * visible at the bottom of the shell — it answers "what am I on?" without a
 * navigation, and it is where the upgrade path belongs.
 */
function PlanFooter() {
  const subscription = useSubscription();
  const plan = subscription.data?.plan ?? "FREE";

  return (
    <div className="shrink-0 border-t border-line p-3">
      <div className="rounded-lg border border-line bg-surface p-3 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <p className="eyebrow text-fg-subtle">Plan</p>
          <PlanBadge plan={plan} />
        </div>

        {plan === "FREE" ? (
          <>
            <p className="mt-2.5 text-xs leading-relaxed text-fg-muted">
              Upgrade for a higher monthly generation allowance.
            </p>
            <Button asChild size="sm" className="mt-3 w-full">
              <Link href="/subscription">
                Upgrade
                <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
          </>
        ) : (
          <Link
            href="/subscription"
            className="mt-2.5 flex items-center gap-1 text-xs text-fg-muted transition-colors hover:text-fg"
          >
            Manage subscription
            <ArrowUpRight className="size-3" />
          </Link>
        )}
      </div>
    </div>
  );
}
