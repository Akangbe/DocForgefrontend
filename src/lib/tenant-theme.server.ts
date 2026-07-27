import "server-only";

import { API_URL, isPrimaryHost } from "@/lib/env";
import type { TenantThemeResponse } from "@/types";

/* The colour maths lives in a pure module so it carries no `server-only`
   import and can be exercised directly by a test runner. Re-exported here so
   existing call sites keep working. */
export { buildTenantPalette, contrastTextColor } from "@/lib/tenant-palette";
export type { TenantPalette } from "@/lib/tenant-palette";

export async function getTenantThemeServer(
  origin: string | undefined
): Promise<TenantThemeResponse | null> {
  const result = await fetchTenantTheme(origin);
  return result.kind === "found" ? result.theme : null;
}

type ThemeFetch =
  | { kind: "found"; theme: TenantThemeResponse }
  | { kind: "not-found" }
  | { kind: "unreachable" };

/**
 * Distinguishes "this domain is not a registered workspace" from "the API did
 * not answer". The original version collapsed both into `null`, which meant a
 * momentary backend outage was indistinguishable from an unknown tenant — and
 * would show every visitor a "workspace not found" page during an incident.
 */
async function fetchTenantTheme(origin: string | undefined): Promise<ThemeFetch> {
  if (!origin) return { kind: "not-found" };

  try {
    const res = await fetch(
      `${API_URL}/api/v1/tenants/theme?domain=${encodeURIComponent(origin)}`,
      { cache: "no-store" }
    );

    if (res.status === 404) return { kind: "not-found" };
    if (!res.ok) return { kind: "unreachable" };

    const theme = (await res.json()) as TenantThemeResponse;
    if (!theme?.name && !theme?.primaryColor) return { kind: "not-found" };
    return { kind: "found", theme };
  } catch {
    return { kind: "unreachable" };
  }
}

export type TenantContext =
  /** DocForge's own domain — render the first-party product. */
  | { state: "first-party"; theme: null }
  /** A registered white-label workspace. */
  | { state: "tenant"; theme: TenantThemeResponse }
  /** A custom domain pointed here that no workspace claims. */
  | { state: "unknown"; theme: null };

/**
 * Resolves what should be rendered for a given origin.
 *
 * Fails open at every step. An unreachable API, or a deployment with no
 * primary hosts configured, yields the first-party product rather than an
 * error screen — a branding fallback is a far smaller failure than an outage.
 */
export async function resolveTenantContext(
  origin: string | undefined,
  host: string | undefined
): Promise<TenantContext> {
  const result = await fetchTenantTheme(origin);

  if (result.kind === "found") return { state: "tenant", theme: result.theme };
  if (result.kind === "unreachable") return { state: "first-party", theme: null };
  if (isPrimaryHost(host)) return { state: "first-party", theme: null };

  return { state: "unknown", theme: null };
}
