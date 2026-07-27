"use client";

import Link from "next/link";
import { ArrowRight, FileText, GraduationCap, Mails } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { DashboardStatCards } from "@/features/dashboard/stat-cards";
import { QuickActions } from "@/features/dashboard/quick-actions";
import { RecentDocumentsCard } from "@/features/dashboard/recent-documents-card";
import { SubscriptionSummaryCard } from "@/features/dashboard/subscription-summary-card";
import { useCoverLetters } from "@/features/cover-letters/hooks";
import { useResumes } from "@/features/resumes/hooks";
import { useSops } from "@/features/sops/hooks";
import { useAuth } from "@/providers/auth-provider";

/** A small mono heading with a rule. Gives the page readable strata without
 *  spending an h2 at heading weight on every band. */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center gap-3">
      <h2 className="eyebrow text-fg-subtle">{children}</h2>
      <span aria-hidden className="h-px flex-1 bg-line" />
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const resumes = useResumes(0, 5);
  const coverLetters = useCoverLetters(0, 5);
  const sops = useSops(0, 5);

  const firstName = user?.fullName?.split(" ")[0];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Overview"
        title={firstName ? `Welcome back, ${firstName}` : "Welcome back"}
        description="Everything you have generated, and everything you can generate next."
        actions={
          <Button asChild size="lg" variant="outline">
            <Link href="/profile">
              Edit profile
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        }
      />

      <DashboardStatCards />

      <section>
        <SectionLabel>Create</SectionLabel>
        <QuickActions />
      </section>

      <section>
        <SectionLabel>Recent activity</SectionLabel>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <RecentDocumentsCard
            title="Resumes"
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
            title="Cover letters"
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
            title="Statements of purpose"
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
      </section>

      <section>
        <SectionLabel>Account</SectionLabel>
        <SubscriptionSummaryCard />
      </section>
    </div>
  );
}
