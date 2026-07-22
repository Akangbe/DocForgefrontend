"use client";

import { FileText, GraduationCap, Mails, Sparkles } from "lucide-react";

import { StatCard } from "@/components/shared/stat-card";
import { StatCardsSkeleton } from "@/components/shared/list-skeleton";
import { useCoverLetters } from "@/features/cover-letters/hooks";
import { useResumes } from "@/features/resumes/hooks";
import { useSops } from "@/features/sops/hooks";
import { useSubscription } from "@/features/subscription/hooks";

export function DashboardStatCards() {
  const resumes = useResumes(0, 5);
  const coverLetters = useCoverLetters(0, 5);
  const sops = useSops(0, 5);
  const subscription = useSubscription();

  const isLoading =
    resumes.isLoading || coverLetters.isLoading || sops.isLoading || subscription.isLoading;

  if (isLoading) return <StatCardsSkeleton />;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Resumes"
        value={resumes.data?.totalElements ?? 0}
        icon={FileText}
        accent="primary"
      />
      <StatCard
        label="Cover letters"
        value={coverLetters.data?.totalElements ?? 0}
        icon={Mails}
        accent="accent"
      />
      <StatCard
        label="Statements of purpose"
        value={sops.data?.totalElements ?? 0}
        icon={GraduationCap}
        accent="warning"
      />
      <StatCard
        label="Current plan"
        value={subscription.data?.plan ?? "FREE"}
        icon={Sparkles}
        accent="success"
        hint={subscription.data?.status ?? undefined}
      />
    </div>
  );
}
