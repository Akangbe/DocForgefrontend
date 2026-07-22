"use client";

import * as React from "react";
import Link from "next/link";
import { Search, ShieldCheck } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ListSkeleton } from "@/components/shared/list-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { PlanBadge, RoleBadge } from "@/components/shared/status-badge";
import { AdminGuard } from "@/features/admin/admin-guard";
import { useAdminUsers } from "@/features/admin/hooks";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { usePageParam } from "@/hooks/use-page-param";
import { formatDate } from "@/utils/format";
import type { UserRole } from "@/types";

function AdminUsersContent() {
  const { page, setPage } = usePageParam();
  const [search, setSearch] = React.useState("");
  const [role, setRole] = React.useState<UserRole | "">("");
  const debouncedSearch = useDebouncedValue(search, 400);

  const users = useAdminUsers(debouncedSearch, role, page);

  return (
    <div className="space-y-6">
      <PageHeader title="Users" description="Search and review platform users." />

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative sm:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="pl-9"
          />
        </div>
        <Select
          value={role || "ALL"}
          onValueChange={(v) => setRole(v === "ALL" ? "" : (v as UserRole))}
        >
          <SelectTrigger className="sm:w-44">
            <SelectValue placeholder="All roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All roles</SelectItem>
            <SelectItem value="USER">User</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
            <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {users.isLoading ? (
        <ListSkeleton />
      ) : users.isError ? (
        <ErrorState onRetry={() => users.refetch()} />
      ) : (users.data?.content.length ?? 0) === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No users found"
          description={debouncedSearch || role ? "Try different filters." : undefined}
        />
      ) : (
        <div className="space-y-3">
          {users.data?.content.map((u) => (
            <Link key={u.id} href={`/admin/users/${u.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{u.fullName}</p>
                    <p className="truncate text-sm text-muted-foreground">{u.email}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {u.subscription?.plan && <PlanBadge plan={u.subscription.plan} />}
                    <RoleBadge role={u.role ?? "USER"} />
                    <span className="hidden text-xs text-muted-foreground sm:block">
                      Joined {formatDate(u.createdAt)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {users.data && (
        <PaginationControls
          page={users.data.page ?? page}
          totalPages={users.data.totalPages ?? 1}
          totalElements={users.data.totalElements ?? 0}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <AdminGuard>
      <AdminUsersContent />
    </AdminGuard>
  );
}
