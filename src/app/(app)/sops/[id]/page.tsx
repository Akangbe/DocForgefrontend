"use client";

import { useParams } from "next/navigation";

import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useSop } from "@/features/sops/hooks";
import { SopEditor } from "@/features/sops/sop-editor";

export default function SopDetailPage() {
  const params = useParams<{ id: string }>();
  const sop = useSop(params.id);

  if (sop.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (sop.isError || !sop.data) {
    return <ErrorState error={sop.error} onRetry={() => sop.refetch()} />;
  }

  return <SopEditor sop={sop.data} />;
}
