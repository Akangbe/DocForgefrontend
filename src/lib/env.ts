export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "https://docfoge-u0rs.onrender.com";

/**
 * Hosts served by DocForge itself rather than by a white-label tenant.
 * Comma-separated, no scheme, optional leading dot for wildcards:
 *
 *   DOCFORGE_PRIMARY_HOSTS=docforge.app,.docforge.app,.vercel.app
 *
 * Deliberately fail-open: when this is unset, every host is treated as
 * first-party and the workspace gate never engages. A misconfigured
 * environment variable must not be able to take the product offline.
 */
const RAW_PRIMARY_HOSTS = process.env.DOCFORGE_PRIMARY_HOSTS ?? "";

export const PRIMARY_HOSTS: string[] = RAW_PRIMARY_HOSTS.split(",")
  .map((h) => h.trim().toLowerCase())
  .filter(Boolean);

/** True when tenant gating is switched on for this deployment. */
export const TENANT_GATING_ENABLED = PRIMARY_HOSTS.length > 0;

/** Local development hosts are always first-party. */
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0", "[::1]"]);

export function isPrimaryHost(host: string | undefined | null): boolean {
  if (!host) return true;
  if (!TENANT_GATING_ENABLED) return true;

  const hostname = host.toLowerCase().split(":")[0];
  if (LOCAL_HOSTS.has(hostname) || hostname.endsWith(".local")) return true;

  return PRIMARY_HOSTS.some((entry) =>
    entry.startsWith(".") ? hostname.endsWith(entry) : hostname === entry
  );
}
