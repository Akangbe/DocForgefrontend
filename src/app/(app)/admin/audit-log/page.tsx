"use client";

import { ScrollText } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ListSkeleton } from "@/components/shared/list-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { AdminGuard } from "@/features/admin/admin-guard";
import { useAuditLog } from "@/features/admin/hooks";
import { usePageParam } from "@/hooks/use-page-param";
import { formatDate } from "@/utils/format";

const actionLabels: Record<string, string> = {
  TENANT_CREATED: "Tenant created",
  TENANT_STATUS_CHANGED: "Tenant status changed",
  USER_ROLE_CHANGED: "User role changed",
};

function AdminAuditLogContent() {
  const { page, setPage } = usePageParam();
  const auditLog = useAuditLog(page);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit log"
        description="An append-only record of every privileged action taken on the platform."
      />

      {auditLog.isLoading ? (
        <ListSkeleton />
      ) : auditLog.isError ? (
        <ErrorState onRetry={() => auditLog.refetch()} />
      ) : (auditLog.data?.content.length ?? 0) === 0 ? (
        <EmptyState icon={ScrollText} title="No audit events yet" />
      ) : (
        <div className="space-y-3">
          {auditLog.data?.content.map((event) => (
            <Card key={event.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {actionLabels[event.action ?? ""] ?? event.action}
                    </Badge>
                    <span className="text-sm text-muted-foreground">{event.targetType}</span>
                  </div>
                  {event.details && (
                    <p className="mt-1.5 truncate text-sm text-foreground">{event.details}</p>
                  )}
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatDate(event.createdAt, "MMM d, yyyy HH:mm")}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {auditLog.data && (
        <PaginationControls
          page={auditLog.data.page ?? page}
          totalPages={auditLog.data.totalPages ?? 1}
          totalElements={auditLog.data.totalElements ?? 0}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}

export default function AdminAuditLogPage() {
  return (
    <AdminGuard superAdminOnly>
      <AdminAuditLogContent />
    </AdminGuard>
  );
}
