"use client";

import Link from "next/link";
import { UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfile } from "@/features/profile/hooks";
import { useTenant } from "@/providers/tenant-provider";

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
        title="Complete your profile first"
        description={`Add at least one work experience, education entry, or skill so ${tenant.name} has something to build from.`}
        action={
          <Button asChild size="sm">
            <Link href="/profile">Go to profile</Link>
          </Button>
        }
      />
    );
  }

  return <>{children}</>;
}
