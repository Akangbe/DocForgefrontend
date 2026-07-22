"use client";

import { useParams } from "next/navigation";

import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useCoverLetter } from "@/features/cover-letters/hooks";
import { CoverLetterEditor } from "@/features/cover-letters/cover-letter-editor";

export default function CoverLetterDetailPage() {
  const params = useParams<{ id: string }>();
  const coverLetter = useCoverLetter(params.id);

  if (coverLetter.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (coverLetter.isError || !coverLetter.data) {
    return <ErrorState error={coverLetter.error} onRetry={() => coverLetter.refetch()} />;
  }

  return <CoverLetterEditor coverLetter={coverLetter.data} />;
}
