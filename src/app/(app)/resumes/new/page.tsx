"use client";

import { PageHeader } from "@/components/shared/page-header";
import { ProfileCompletenessGate } from "@/features/profile/profile-completeness-gate";
import { GenerateResumeForm } from "@/features/resumes/generate-form";

export default function NewResumePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="New resume" />
      <ProfileCompletenessGate>
        <GenerateResumeForm />
      </ProfileCompletenessGate>
    </div>
  );
}
