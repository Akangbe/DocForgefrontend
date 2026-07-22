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
import { StatCard } from "@/components/shared/stat-card";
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
        title="Platform overview"
        description="Lifetime stats across every tenant on DocForge."
      />

      {overview.isLoading ? (
        <StatCardsSkeleton count={6} />
      ) : overview.isError ? (
        <ErrorState onRetry={() => overview.refetch()} />
      ) : overview.data ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Total users"
            value={overview.data.totalUsers ?? 0}
            icon={Users}
            accent="primary"
          />
          <StatCard
            label="Admins"
            value={overview.data.totalAdmins ?? 0}
            icon={UserCog}
            accent="accent"
          />
          <StatCard
            label="Super admins"
            value={overview.data.totalSuperAdmins ?? 0}
            icon={ShieldCheck}
            accent="warning"
          />
          <StatCard
            label="Tenants"
            value={overview.data.totalTenants ?? 0}
            icon={Building2}
            accent="primary"
          />
          <StatCard
            label="Active Pro subscriptions"
            value={overview.data.activeProSubscriptions ?? 0}
            icon={Sparkles}
            accent="success"
          />
          <StatCard
            label="Lifetime revenue"
            value={formatRevenue(overview.data.totalRevenueMinor, overview.data.currency)}
            icon={CircleDollarSign}
            accent="success"
            hint="Gross, all-time"
          />
        </div>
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
