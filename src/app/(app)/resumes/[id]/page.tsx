"use client";

import { useParams } from "next/navigation";

import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useResume } from "@/features/resumes/hooks";
import { ResumeEditor } from "@/features/resumes/resume-editor";

export default function ResumeDetailPage() {
  const params = useParams<{ id: string }>();
  const resume = useResume(params.id);

  if (resume.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (resume.isError || !resume.data) {
    return <ErrorState error={resume.error} onRetry={() => resume.refetch()} />;
  }

  return <ResumeEditor resume={resume.data} />;
}
