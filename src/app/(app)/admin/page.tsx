"use client";

import {
  Building2,
  CircleDollarSign,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users,
} from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { StatCard, StatStrip } from "@/components/shared/stat-card";
import { StatCardsSkeleton } from "@/components/shared/list-skeleton";
import { AdminGuard } from "@/features/admin/admin-guard";
import { useAdminOverview } from "@/features/admin/hooks";

function formatRevenue(minor: number | undefined, currency: string | undefined) {
  if (minor === undefined || !currency) return "—";
  const amount = minor / 100;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount.toLocaleString()} ${currency}`;
  }
}

function AdminOverviewContent() {
  const overview = useAdminOverview();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin"
        title="Platform overview"
        description="Lifetime stats across every tenant on DocForge."
      />

      {overview.isLoading ? (
        <StatCardsSkeleton count={6} />
      ) : overview.isError ? (
        <ErrorState onRetry={() => overview.refetch()} />
      ) : overview.data ? (
        <StatStrip columns={3}>
          <StatCard label="Total users" value={overview.data.totalUsers ?? 0} icon={Users} />
          <StatCard label="Admins" value={overview.data.totalAdmins ?? 0} icon={UserCog} />
          <StatCard
            label="Super admins"
            value={overview.data.totalSuperAdmins ?? 0}
            icon={ShieldCheck}
          />
          <StatCard
            label="Tenants"
            value={overview.data.totalTenants ?? 0}
            icon={Building2}
          />
          <StatCard
            label="Active Pro subscriptions"
            value={overview.data.activeProSubscriptions ?? 0}
            icon={Sparkles}
          />
          <StatCard
            label="Lifetime revenue"
            value={formatRevenue(overview.data.totalRevenueMinor, overview.data.currency)}
            icon={CircleDollarSign}
            accent="accent"
            hint="Gross, all-time"
          />
        </StatStrip>
      ) : null}
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <AdminGuard superAdminOnly>
      <AdminOverviewContent />
    </AdminGuard>
  );
}
