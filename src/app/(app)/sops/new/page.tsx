"use client";

import { PageHeader } from "@/components/shared/page-header";
import { ProfileCompletenessGate } from "@/features/profile/profile-completeness-gate";
import { GenerateSopForm } from "@/features/sops/generate-form";

export default function NewSopPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="New statement of purpose" />
      <ProfileCompletenessGate>
        <GenerateSopForm />
      </ProfileCompletenessGate>
    </div>
  );
}
