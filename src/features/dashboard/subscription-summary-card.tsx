"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { PlanBadge, SubscriptionStatusBadge } from "@/components/shared/status-badge";
import { useSubscription } from "@/features/subscription/hooks";
import { UsageMeter } from "@/features/subscription/usage-meter";
import { formatDate } from "@/utils/format";

/**
 * A full-width horizontal band rather than a narrow card sitting alone in a
 * three-column grid. Subscription state is a single line of fact plus one
 * action, so it should occupy one line.
 */
export function SubscriptionSummaryCard() {
  const subscription = useSubscription();

  if (subscription.isError) {
    return (
      <ErrorState
        onRetry={() => subscription.refetch()}
        title="Couldn't load your subscription"
        className="py-10"
      />
    );
  }

  if (subscription.isLoading) {
    return (
      <div className="flex items-center justify-between gap-4 rounded-xl border border-line bg-surface px-5 py-4 shadow-xs">
        <div className="space-y-2">
          <Skeleton className="h-3 w-16 rounded-sm" />
          <Skeleton className="h-5 w-40 rounded-sm" />
        </div>
        <Skeleton className="h-8 w-28 rounded-md" />
      </div>
    );
  }

  const data = subscription.data;
  if (!data) return null;

  const plan = data.plan ?? "FREE";

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface px-5 py-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="eyebrow text-fg-subtle">Subscription</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <PlanBadge plan={plan} />
          <SubscriptionStatusBadge status={data.status ?? "ACTIVE"} />
          {data.currentPeriodEnd && (
            <>
              <span aria-hidden className="h-3 w-px bg-line" />
              <span className="text-xs text-fg-subtle">
                Renews {formatDate(data.currentPeriodEnd)}
              </span>
            </>
          )}
        </div>
      </div>

      <UsageMeter variant="full" className="w-full sm:max-w-xs" />

      <Button
        asChild
        size="lg"
        variant={plan === "FREE" ? "default" : "outline"}
        className="shrink-0"
      >
        <Link href="/subscription">
          {plan === "FREE" ? "Upgrade to Pro" : "Manage subscription"}
          <ArrowRight className="size-4" />
        </Link>
      </Button>
    </div>
  );
}
