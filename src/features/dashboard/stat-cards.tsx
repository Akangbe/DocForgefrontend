"use client";

import { FileSearch2, FileText, GraduationCap, Mails } from "lucide-react";

import { StatCard, StatStrip } from "@/components/shared/stat-card";
import { StatCardsSkeleton } from "@/components/shared/list-skeleton";
import { useCoverLetters } from "@/features/cover-letters/hooks";
import { useResumes } from "@/features/resumes/hooks";
import { useSops } from "@/features/sops/hooks";

/**
 * One instrument panel instead of four floating tiles. The plan card that
 * used to sit in this row has moved out — mixing a subscription state into a
 * row of document counts made the row mean two different things at once.
 */
export function DashboardStatCards() {
  const resumes = useResumes(0, 5);
  const coverLetters = useCoverLetters(0, 5);
  const sops = useSops(0, 5);

  const isLoading = resumes.isLoading || coverLetters.isLoading || sops.isLoading;

  if (isLoading) return <StatCardsSkeleton count={4} />;

  const total =
    (resumes.data?.totalElements ?? 0) +
    (coverLetters.data?.totalElements ?? 0) +
    (sops.data?.totalElements ?? 0);

  return (
    <StatStrip columns={4}>
      <StatCard label="All documents" value={total} icon={FileSearch2} accent="accent" />
      <StatCard label="Resumes" value={resumes.data?.totalElements ?? 0} icon={FileText} />
      <StatCard
        label="Cover letters"
        value={coverLetters.data?.totalElements ?? 0}
        icon={Mails}
      />
      <StatCard
        label="Statements of purpose"
        value={sops.data?.totalElements ?? 0}
        icon={GraduationCap}
      />
    </StatStrip>
  );
}
