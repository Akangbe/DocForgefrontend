import { contrastTextColor } from "@/lib/tenant-theme.server";
import type { TenantThemeResponse } from "@/types";

/**
 * Server-rendered CSS variable override for a white-label tenant's brand
 * color. Renders nothing when there's no tenant theme, so DocForge's own
 * navy/emerald palette from globals.css is left untouched.
 */
export function TenantThemeStyle({ theme }: { theme: TenantThemeResponse | null }) {
  if (!theme?.primaryColor) return null;

  const foreground = contrastTextColor(theme.primaryColor);
  const css = `
    :root {
      --primary: ${theme.primaryColor};
      --primary-foreground: ${foreground};
      --ring: ${theme.primaryColor};
      --sidebar-primary: ${theme.primaryColor};
      --sidebar-primary-foreground: ${foreground};
      --sidebar-ring: ${theme.primaryColor};
    }
    .dark {
      --primary: ${theme.primaryColor};
      --primary-foreground: ${foreground};
      --ring: ${theme.primaryColor};
      --sidebar-primary: ${theme.primaryColor};
      --sidebar-primary-foreground: ${foreground};
      --sidebar-ring: ${theme.primaryColor};
    }
  `;

  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
