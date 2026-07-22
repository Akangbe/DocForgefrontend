import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { adminService } from "@/services/admin.service";
import type { ChangeRoleRequest, CreateTenantRequest, UpdateTenantStatusRequest, UserRole } from "@/types";

export const adminKeys = {
  all: ["admin"] as const,
  users: () => [...adminKeys.all, "users"] as const,
  usersList: (q: string, role: string, page: number, size: number) =>
    [...adminKeys.users(), q, role, page, size] as const,
  userDetail: (id: string) => [...adminKeys.all, "user", id] as const,
  tenants: () => [...adminKeys.all, "tenants"] as const,
  overview: () => [...adminKeys.all, "overview"] as const,
  auditLog: (page: number, size: number) => [...adminKeys.all, "audit-log", page, size] as const,
};

export function useAdminUsers(q: string, role: UserRole | "", page: number, size = 20) {
  return useQuery({
    queryKey: adminKeys.usersList(q, role, page, size),
    queryFn: () =>
      adminService.listUsers({
        q: q || undefined,
        role: role || undefined,
        page,
        size,
      }),
    placeholderData: (previous) => previous,
  });
}

export function useAdminUser(id: string | undefined) {
  return useQuery({
    queryKey: adminKeys.userDetail(id ?? ""),
    queryFn: () => adminService.getUser(id!),
    enabled: !!id,
  });
}

export function useChangeUserRole(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ChangeRoleRequest) => adminService.changeUserRole(userId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(adminKeys.userDetail(userId), data);
      queryClient.invalidateQueries({ queryKey: adminKeys.users() });
    },
  });
}

export function useAdminTenants() {
  return useQuery({
    queryKey: adminKeys.tenants(),
    queryFn: () => adminService.listTenants(),
  });
}

export function useCreateTenant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTenantRequest) => adminService.createTenant(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.tenants() });
    },
  });
}

export function useUpdateTenantStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ tenantId, payload }: { tenantId: string; payload: UpdateTenantStatusRequest }) =>
      adminService.updateTenantStatus(tenantId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.tenants() });
    },
  });
}

export function useAdminOverview() {
  return useQuery({
    queryKey: adminKeys.overview(),
    queryFn: () => adminService.getOverview(),
  });
}

export function useAuditLog(page: number, size = 20) {
  return useQuery({
    queryKey: adminKeys.auditLog(page, size),
    queryFn: () => adminService.getAuditLog(page, size),
    placeholderData: (previous) => previous,
  });
}
