"use client";

import Link from "next/link";
import { UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfile } from "@/features/profile/hooks";
import { ImportCvButton } from "@/features/onboarding/import-cv-dialog";
import { useTenant } from "@/providers/tenant-provider";

/**
 * The gate used to be a dead end: it told the user to go and fill in a
 * profile, then sent them to a page of empty forms. It is the single point in
 * the product where the most people give up, so it now offers the fast path
 * — paste a CV — right where the block happens, and keeps manual entry as the
 * secondary option.
 */
export function ProfileCompletenessGate({ children }: { children: React.ReactNode }) {
  const profile = useProfile();
  const tenant = useTenant();

  if (profile.isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (profile.isError) {
    return <ErrorState onRetry={() => profile.refetch()} />;
  }

  const isEmpty =
    (profile.data?.experiences?.length ?? 0) === 0 &&
    (profile.data?.educations?.length ?? 0) === 0 &&
    (profile.data?.skills?.length ?? 0) === 0;

  if (isEmpty) {
    return (
      <EmptyState
        icon={UserRound}
        title="Add your background first"
        description={`Paste your existing CV and ${tenant.name} will fill in your experience, education and skills in a few seconds. You can check everything before it saves.`}
        action={
          <div className="flex flex-col items-center gap-3 sm:flex-row">
            <ImportCvButton profile={profile.data} />
            <Button asChild variant="outline" size="lg">
              <Link href="/profile">Enter it manually</Link>
            </Button>
          </div>
        }
      />
    );
  }

  return <>{children}</>;
}
