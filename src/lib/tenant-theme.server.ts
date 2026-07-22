import "server-only";

import { API_URL } from "@/lib/env";
import type { TenantThemeResponse } from "@/types";

export async function getTenantThemeServer(
  origin: string | undefined
): Promise<TenantThemeResponse | null> {
  if (!origin) return null;
  try {
    const res = await fetch(
      `${API_URL}/api/v1/tenants/theme?domain=${encodeURIComponent(origin)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as TenantThemeResponse;
    return data;
  } catch {
    return null;
  }
}

/** Picks readable text (near-white or near-black) for a background hex color. */
export function contrastTextColor(hex: string | undefined | null): string {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) return "#ffffff";
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const linear = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const luminance = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  return luminance > 0.5 ? "#0a0e1a" : "#ffffff";
}
