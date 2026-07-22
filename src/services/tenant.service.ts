import { http } from "@/lib/http";
import type { TenantThemeResponse } from "@/types";

export const tenantService = {
  getTheme: (domain: string) =>
    http
      .get<TenantThemeResponse>("/api/v1/tenants/theme", { params: { domain } })
      .then((r) => r.data),
};
