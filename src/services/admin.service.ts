import { http } from "@/lib/http";
import type {
  AdminUserDetailResponse,
  AdminUserSummaryResponse,
  AuditEventResponse,
  ChangeRoleRequest,
  CreateTenantRequest,
  PageResponse,
  PlatformOverviewResponse,
  TenantResponse,
  UpdateTenantStatusRequest,
  UserRole,
} from "@/types";

export const adminService = {
  listUsers: (params: { q?: string; role?: UserRole; page?: number; size?: number }) =>
    http
      .get<PageResponse<AdminUserSummaryResponse>>("/api/v1/admin/users", {
        params,
      })
      .then((r) => r.data),

  getUser: (userId: string) =>
    http
      .get<AdminUserDetailResponse>(`/api/v1/admin/users/${userId}`)
      .then((r) => r.data),

  changeUserRole: (userId: string, payload: ChangeRoleRequest) =>
    http
      .patch<AdminUserDetailResponse>(`/api/v1/admin/users/${userId}/role`, payload)
      .then((r) => r.data),

  listTenants: () =>
    http.get<TenantResponse[]>("/api/v1/admin/tenants").then((r) => r.data),

  createTenant: (payload: CreateTenantRequest) =>
    http.post<TenantResponse>("/api/v1/admin/tenants", payload).then((r) => r.data),

  updateTenantStatus: (tenantId: string, payload: UpdateTenantStatusRequest) =>
    http
      .patch<TenantResponse>(`/api/v1/admin/tenants/${tenantId}/status`, payload)
      .then((r) => r.data),

  getOverview: () =>
    http.get<PlatformOverviewResponse>("/api/v1/admin/overview").then((r) => r.data),

  getAuditLog: (page = 0, size = 20) =>
    http
      .get<PageResponse<AuditEventResponse>>("/api/v1/admin/audit-log", {
        params: { page, size },
      })
      .then((r) => r.data),
};
