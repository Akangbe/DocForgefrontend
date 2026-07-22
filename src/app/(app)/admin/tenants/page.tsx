"use client";

import * as React from "react";
import { Building2, Plus } from "lucide-react";
import toast from "react-hot-toast";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ListSkeleton } from "@/components/shared/list-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { AdminGuard } from "@/features/admin/admin-guard";
import { CreateTenantDialog } from "@/features/admin/create-tenant-dialog";
import { useAdminTenants, useUpdateTenantStatus } from "@/features/admin/hooks";
import { showApiErrorToast } from "@/lib/error-toast";
import { cn } from "@/lib/utils";
import { formatDate } from "@/utils/format";
import type { TenantResponse } from "@/types";

function AdminTenantsContent() {
  const tenants = useAdminTenants();
  const updateStatus = useUpdateTenantStatus();
  const [createOpen, setCreateOpen] = React.useState(false);
  const [statusTarget, setStatusTarget] = React.useState<TenantResponse | undefined>();

  async function confirmStatusChange() {
    if (!statusTarget?.id) return;
    const nextStatus = statusTarget.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      await updateStatus.mutateAsync({ tenantId: statusTarget.id, payload: { status: nextStatus } });
      toast.success(nextStatus === "ACTIVE" ? "Tenant reactivated" : "Tenant suspended");
      setStatusTarget(undefined);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tenants"
        description="White-label partners running DocForge under their own brand."
        actions={
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" />
            New tenant
          </Button>
        }
      />

      {tenants.isLoading ? (
        <ListSkeleton />
      ) : tenants.isError ? (
        <ErrorState onRetry={() => tenants.refetch()} />
      ) : (tenants.data?.length ?? 0) === 0 ? (
        <EmptyState
          icon={Building2}
          title="No tenants yet"
          description="Provision your first white-label partner."
          action={
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              New tenant
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {tenants.data?.map((tenant) => (
            <Card key={tenant.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar className="size-10 rounded-lg">
                    {tenant.logoUrl && <AvatarImage src={tenant.logoUrl} alt={tenant.name} />}
                    <AvatarFallback className="rounded-lg bg-secondary text-secondary-foreground">
                      {tenant.name?.[0]?.toUpperCase() ?? "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{tenant.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{tenant.domain}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="hidden text-xs text-muted-foreground sm:block">
                    Created {formatDate(tenant.createdAt)}
                  </span>
                  <Badge
                    variant="outline"
                    className={cn(
                      tenant.status === "ACTIVE"
                        ? "border-success/30 bg-success/10 text-success"
                        : "border-destructive/30 bg-destructive/10 text-destructive"
                    )}
                  >
                    {tenant.status}
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setStatusTarget(tenant)}
                  >
                    {tenant.status === "ACTIVE" ? "Suspend" : "Reactivate"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <CreateTenantDialog open={createOpen} onOpenChange={setCreateOpen} />

      <ConfirmDialog
        open={!!statusTarget}
        onOpenChange={(open) => !open && setStatusTarget(undefined)}
        title={
          statusTarget?.status === "ACTIVE"
            ? `Suspend ${statusTarget?.name}?`
            : `Reactivate ${statusTarget?.name}?`
        }
        description={
          statusTarget?.status === "ACTIVE"
            ? "Users under this tenant will be unable to register or log in until it's reactivated."
            : "Users under this tenant will be able to register and log in again."
        }
        confirmLabel={statusTarget?.status === "ACTIVE" ? "Suspend" : "Reactivate"}
        destructive={statusTarget?.status === "ACTIVE"}
        isLoading={updateStatus.isPending}
        onConfirm={confirmStatusChange}
      />
    </div>
  );
}

export default function AdminTenantsPage() {
  return (
    <AdminGuard superAdminOnly>
      <AdminTenantsContent />
    </AdminGuard>
  );
}
