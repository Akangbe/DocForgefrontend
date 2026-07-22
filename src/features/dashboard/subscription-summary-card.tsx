"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { PlanBadge, SubscriptionStatusBadge } from "@/components/shared/status-badge";
import { useSubscription } from "@/features/subscription/hooks";
import { formatDate } from "@/utils/format";

export function SubscriptionSummaryCard() {
  const subscription = useSubscription();

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="size-4 text-muted-foreground" />
          Subscription
        </CardTitle>
        <Button asChild variant="ghost" size="sm">
          <Link href="/subscription">
            Manage
            <ArrowRight className="size-3.5" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {subscription.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-4 w-40" />
          </div>
        ) : subscription.isError ? (
          <ErrorState onRetry={() => subscription.refetch()} className="py-6" />
        ) : subscription.data ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <PlanBadge plan={subscription.data.plan ?? "FREE"} />
              <SubscriptionStatusBadge status={subscription.data.status ?? "ACTIVE"} />
            </div>
            {subscription.data.currentPeriodEnd && (
              <p className="text-sm text-muted-foreground">
                Renews {formatDate(subscription.data.currentPeriodEnd)}
              </p>
            )}
            {subscription.data.plan === "FREE" && (
              <Button asChild size="sm" className="mt-2">
                <Link href="/subscription">Upgrade to Pro</Link>
              </Button>
            )}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
