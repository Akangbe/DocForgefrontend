"use client";

import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ProfileBasicsForm } from "@/features/profile/basics-form";
import { CareerTargetForm } from "@/features/profile/career-target-form";
import { EducationSection } from "@/features/profile/education-section";
import { ExperienceSection } from "@/features/profile/experience-section";
import { SkillsSection } from "@/features/profile/skills-section";
import { useProfile } from "@/features/profile/hooks";
import { ImportCvButton } from "@/features/onboarding/import-cv-dialog";
import { useTenant } from "@/providers/tenant-provider";

export default function ProfilePage() {
  const profile = useProfile();
  const tenant = useTenant();

  /* An empty profile is the moment import is worth the most, so the button
     is promoted to primary there and demoted to secondary once there is
     something to lose. */
  const isEmptyProfile =
    (profile.data?.experiences?.length ?? 0) === 0 &&
    (profile.data?.educations?.length ?? 0) === 0 &&
    (profile.data?.skills?.length ?? 0) === 0;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Account"
        title="Profile"
        description={`This information powers every resume, cover letter, and SOP ${tenant.name} generates for you.`}
        actions={
          profile.data ? (
            <ImportCvButton
              profile={profile.data}
              variant={isEmptyProfile ? "default" : "outline"}
            />
          ) : null
        }
      />

      {profile.isLoading ? (
        <div className="space-y-4">
          <Card>
            <CardContent className="space-y-4 py-6">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-9 w-32" />
            </CardContent>
          </Card>
        </div>
      ) : profile.isError ? (
        <ErrorState onRetry={() => profile.refetch()} />
      ) : profile.data ? (
        <div className="space-y-6">
          <ProfileBasicsForm profile={profile.data} />
          <CareerTargetForm profile={profile.data} />
          <ExperienceSection experiences={profile.data.experiences ?? []} />
          <EducationSection educations={profile.data.educations ?? []} />
          <SkillsSection skills={profile.data.skills ?? []} />
        </div>
      ) : null}
    </div>
  );
}
