import { Skeleton } from "@/components/ui/skeleton";
import { StatStrip } from "@/components/shared/stat-card";
import { DocumentList } from "@/components/shared/document-row";

/**
 * Skeletons mirror the exact geometry of what replaces them — same row
 * height, same container, same seams. A skeleton that does not match causes
 * a layout jump on load, which is the cheapest-looking moment in any app.
 */
export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <DocumentList>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3">
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton
              className="h-3.5 rounded-sm"
              style={{ width: `${38 + ((i * 13) % 26)}%` }}
            />
            <Skeleton
              className="h-2.5 rounded-sm"
              style={{ width: `${22 + ((i * 9) % 18)}%` }}
            />
          </div>
          <Skeleton className="hidden h-2.5 w-16 shrink-0 rounded-sm sm:block" />
          <Skeleton className="size-7 shrink-0 rounded-md" />
        </div>
      ))}
    </DocumentList>
  );
}

export function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  const columns = count % 3 === 0 && count % 4 !== 0 ? 3 : 4;

  return (
    <StatStrip columns={columns as 2 | 3 | 4}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="px-5 py-4.5">
          <Skeleton className="h-2.5 w-24 rounded-sm" />
          <Skeleton className="mt-3 h-7 w-14 rounded-sm" />
        </div>
      ))}
    </StatStrip>
  );
}
