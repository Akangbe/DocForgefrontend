"use client";

import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ProfileBasicsForm } from "@/features/profile/basics-form";
import { EducationSection } from "@/features/profile/education-section";
import { ExperienceSection } from "@/features/profile/experience-section";
import { SkillsSection } from "@/features/profile/skills-section";
import { useProfile } from "@/features/profile/hooks";
import { useTenant } from "@/providers/tenant-provider";

export default function ProfilePage() {
  const profile = useProfile();
  const tenant = useTenant();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Profile"
        description={`This information powers every resume, cover letter, and SOP ${tenant.name} generates for you.`}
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
          <ExperienceSection experiences={profile.data.experiences ?? []} />
          <EducationSection educations={profile.data.educations ?? []} />
          <SkillsSection skills={profile.data.skills ?? []} />
        </div>
      ) : null}
    </div>
  );
}
