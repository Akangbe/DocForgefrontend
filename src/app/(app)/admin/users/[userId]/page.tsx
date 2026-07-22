"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ShieldEllipsis } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/shared/error-state";
import { PlanBadge, RoleBadge, SubscriptionStatusBadge } from "@/components/shared/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminGuard } from "@/features/admin/admin-guard";
import { ChangeRoleDialog } from "@/features/admin/change-role-dialog";
import { useAdminUser } from "@/features/admin/hooks";
import { useAuth } from "@/providers/auth-provider";
import { formatDate } from "@/utils/format";

function AdminUserDetailContent() {
  const params = useParams<{ userId: string }>();
  const userDetail = useAdminUser(params.userId);
  const { user: currentUser } = useAuth();
  const [roleDialogOpen, setRoleDialogOpen] = React.useState(false);

  if (userDetail.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (userDetail.isError || !userDetail.data) {
    return <ErrorState error={userDetail.error} onRetry={() => userDetail.refetch()} />;
  }

  const user = userDetail.data;
  const usage = user.generationUsage;
  const usagePercent =
    usage?.limit && usage.limit > 0 ? Math.min(100, Math.round(((usage.count ?? 0) / usage.limit) * 100)) : 0;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon-sm">
          <Link href="/admin/users">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <h1 className="text-lg font-semibold text-foreground">User details</h1>
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-center gap-4 pt-6">
          <Avatar className="size-14">
            <AvatarFallback className="bg-primary text-primary-foreground text-lg font-medium">
              {user.fullName?.[0]?.toUpperCase() ?? "?"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-semibold text-foreground">{user.fullName}</p>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          </div>
          <RoleBadge role={user.role ?? "USER"} />
          {currentUser?.role === "SUPER_ADMIN" && (
            <Button variant="outline" size="sm" onClick={() => setRoleDialogOpen(true)}>
              <ShieldEllipsis className="size-4" />
              Change role
            </Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Subscription</CardTitle>
        </CardHeader>
        <CardContent>
          {user.subscription ? (
            <div className="flex flex-wrap items-center gap-3">
              <PlanBadge plan={user.subscription.plan ?? "FREE"} />
              <SubscriptionStatusBadge status={user.subscription.status ?? "ACTIVE"} />
              {user.subscription.currentPeriodEnd && (
                <span className="text-sm text-muted-foreground">
                  Renews {formatDate(user.subscription.currentPeriodEnd)}
                </span>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No subscription data available.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Generation usage</CardTitle>
        </CardHeader>
        <CardContent>
          {usage ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {usage.count ?? 0} of {usage.limit ?? 0} generations used
                </span>
                <span className="font-medium text-foreground">{usagePercent}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
              {usage.periodStart && (
                <p className="text-xs text-muted-foreground">
                  Period started {formatDate(usage.periodStart)}
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No usage data available.</p>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Joined {formatDate(user.createdAt)}
      </p>

      <ChangeRoleDialog user={user} open={roleDialogOpen} onOpenChange={setRoleDialogOpen} />
    </div>
  );
}

export default function AdminUserDetailPage() {
  return (
    <AdminGuard>
      <AdminUserDetailContent />
    </AdminGuard>
  );
}
