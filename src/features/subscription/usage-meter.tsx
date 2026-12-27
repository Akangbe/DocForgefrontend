"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useGenerationUsage } from "@/features/subscription/hooks";
import { cn } from "@/lib/utils";
import { formatDate } from "@/utils/format";

/**
 * "How many AI generations have I used this month?"
 *
 * Every AI action (generate, tailor, CV import, ATS review, assistant) draws
 * one unit from the same monthly allowance. With a cap: count of limit, a bar,
 * and the reset date, turning to an upgrade prompt once it runs out. Without
 * one (PRO, or limits switched off during the beta): just the running count.
 */
export function UsageMeter({
  variant = "compact",
  className,
}: {
  /** compact: sidebar box. full: dashboard band. */
  variant?: "compact" | "full";
  className?: string;
}) {
  const usage = useGenerationUsage();

  if (usage.isLoading) {
    return (
      <div className={cn("space-y-2", className)}>
        <Skeleton className="h-3 w-28 rounded-sm" />
        <Skeleton className="h-1.5 w-full rounded-full" />
      </div>
    );
  }

  const data = usage.data;
  if (!data) return null;

  const count = data.count ?? 0;
  const limit = data.limit ?? null;
  const remaining = data.remaining ?? null;
  const resets = formatDate(data.resetsOn, "MMM d");
  const exhausted = limit !== null && remaining !== null && remaining <= 0;
  const low = limit !== null && remaining !== null && remaining > 0 && remaining <= 1;
  const percent = limit ? Math.min(100, Math.round((count / limit) * 100)) : 0;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <p className={cn("text-fg-muted", variant === "full" ? "text-sm" : "text-xs")}>
          {limit !== null ? (
            <>
              <span className="font-semibold text-fg">{count}</span> of {limit} AI generations
            </>
          ) : (
            <>
              <span className="font-semibold text-fg">{count}</span> AI generation
              {count === 1 ? "" : "s"} this month
            </>
          )}
        </p>
        {limit === null && <span className="text-[0.6875rem] text-fg-subtle">Unlimited</span>}
      </div>

      {limit !== null && (
        <Progress
          value={percent}
          aria-label={`${count} of ${limit} AI generations used`}
          className={cn(
            "h-1.5",
            exhausted && "[&>[data-slot=progress-indicator]]:bg-destructive",
            low && "[&>[data-slot=progress-indicator]]:bg-warning"
          )}
        />
      )}

      <p className="text-[0.6875rem] text-fg-subtle">
        {exhausted ? (
          <>
            You&apos;ve used this month&apos;s allowance.{" "}
            <Link href="/subscription" className="inline-flex items-center gap-0.5 font-medium text-primary hover:underline">
              Upgrade
              <ArrowUpRight className="size-3" />
            </Link>{" "}
            or wait until {resets}.
          </>
        ) : (
          <>Resets {resets}</>
        )}
      </p>
    </div>
  );
}
