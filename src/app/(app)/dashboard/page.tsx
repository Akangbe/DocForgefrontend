"use client";

import { FileText, GraduationCap, Mails } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { DashboardStatCards } from "@/features/dashboard/stat-cards";
import { QuickActions } from "@/features/dashboard/quick-actions";
import { RecentDocumentsCard } from "@/features/dashboard/recent-documents-card";
import { SubscriptionSummaryCard } from "@/features/dashboard/subscription-summary-card";
import { useCoverLetters } from "@/features/cover-letters/hooks";
import { useResumes } from "@/features/resumes/hooks";
import { useSops } from "@/features/sops/hooks";
import { useAuth } from "@/providers/auth-provider";

export default function DashboardPage() {
  const { user } = useAuth();
  const resumes = useResumes(0, 5);
  const coverLetters = useCoverLetters(0, 5);
  const sops = useSops(0, 5);

  return (
    <div className="space-y-10">
      <PageHeader
        title={`Welcome back${user?.fullName ? `, ${user.fullName.split(" ")[0]}` : ""}`}
        description="Here's what's happening with your applications."
      />

      <DashboardStatCards />

      <div>
        <h2 className="mb-3 text-sm font-medium text-muted-foreground">Quick actions</h2>
        <QuickActions />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <RecentDocumentsCard
          title="Recent resumes"
          icon={FileText}
          viewAllHref="/resumes"
          newHref="/resumes/new"
          isLoading={resumes.isLoading}
          isError={resumes.isError}
          onRetry={() => resumes.refetch()}
          emptyLabel="No resumes yet"
          items={(resumes.data?.content ?? []).map((r) => ({
            id: r.id!,
            title: r.title ?? "Untitled resume",
            subtitle: r.targetRole ?? undefined,
            updatedAt: r.updatedAt,
          }))}
        />
        <RecentDocumentsCard
          title="Recent cover letters"
          icon={Mails}
          viewAllHref="/cover-letters"
          newHref="/cover-letters/new"
          isLoading={coverLetters.isLoading}
          isError={coverLetters.isError}
          onRetry={() => coverLetters.refetch()}
          emptyLabel="No cover letters yet"
          items={(coverLetters.data?.content ?? []).map((c) => ({
            id: c.id!,
            title: c.title ?? "Untitled cover letter",
            subtitle: c.company ?? undefined,
            updatedAt: c.updatedAt,
          }))}
        />
        <RecentDocumentsCard
          title="Recent SOPs"
          icon={GraduationCap}
          viewAllHref="/sops"
          newHref="/sops/new"
          isLoading={sops.isLoading}
          isError={sops.isError}
          onRetry={() => sops.refetch()}
          emptyLabel="No statements of purpose yet"
          items={(sops.data?.content ?? []).map((s) => ({
            id: s.id!,
            title: s.title ?? "Untitled SOP",
            subtitle: s.institution ?? undefined,
            updatedAt: s.updatedAt,
          }))}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SubscriptionSummaryCard />
      </div>
    </div>
  );
}
