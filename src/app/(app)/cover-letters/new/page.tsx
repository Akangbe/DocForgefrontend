"use client";

import { PageHeader } from "@/components/shared/page-header";
import { GenerateCoverLetterForm } from "@/features/cover-letters/generate-form";
import { ProfileCompletenessGate } from "@/features/profile/profile-completeness-gate";

export default function NewCoverLetterPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="New cover letter" />
      <ProfileCompletenessGate>
        <GenerateCoverLetterForm />
      </ProfileCompletenessGate>
    </div>
  );
}
