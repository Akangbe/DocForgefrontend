"use client";

import { Sparkles } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { PlanBadge, SubscriptionStatusBadge } from "@/components/shared/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useSubscription } from "@/features/subscription/hooks";
import { PlanCards } from "@/features/subscription/plan-cards";
import { formatDate } from "@/utils/format";

export default function SubscriptionPage() {
  const subscription = useSubscription();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        title="Subscription"
        description="Manage your plan and billing status."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="size-4 text-muted-foreground" />
            Current subscription
          </CardTitle>
        </CardHeader>
        <CardContent>
          {subscription.isLoading ? (
            <Skeleton className="h-8 w-48" />
          ) : subscription.isError ? (
            <ErrorState onRetry={() => subscription.refetch()} className="py-6" />
          ) : subscription.data ? (
            <div className="flex flex-wrap items-center gap-3">
              <PlanBadge plan={subscription.data.plan ?? "FREE"} />
              <SubscriptionStatusBadge status={subscription.data.status ?? "ACTIVE"} />
              {subscription.data.currentPeriodEnd && (
                <span className="text-sm text-muted-foreground">
                  Renews {formatDate(subscription.data.currentPeriodEnd)}
                </span>
              )}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-3 text-sm font-medium text-muted-foreground">Available plans</h2>
        <PlanCards currentPlan={subscription.data?.plan} />
      </div>
    </div>
  );
}
