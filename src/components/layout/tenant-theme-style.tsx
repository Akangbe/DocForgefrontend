import { buildTenantPalette } from "@/lib/tenant-theme.server";
import type { TenantThemeResponse } from "@/types";

/**
 * Server-rendered CSS variable override that rebrands the whole product for a
 * white-label tenant from the single `primaryColor` the API returns.
 *
 * The design system separates two roles that a naive override conflates:
 *
 *   --primary  the solid action colour — buttons, the logo mark
 *   --brand    the accent identity — links, focus rings, active nav, badges,
 *              eyebrow numerals, soft fills and hairlines
 *
 * Overriding only --primary, as this component originally did, leaves every
 * accent on DocForge's own indigo: the tenant gets their colour on buttons and
 * ours on everything else. Both scales are driven here, from a palette whose
 * fill and text steps are computed separately so each one clears 4.5:1 in the
 * role it actually plays.
 *
 * `--ink` is deliberately *not* overridden. The dark editorial panels — the
 * closing call to action, the auth aside — are part of the product's design
 * language rather than the tenant's identity, and a light brand colour would
 * make them unreadable. The tenant's colour reaches those surfaces through the
 * accents layered on top instead.
 */
export function TenantThemeStyle({ theme }: { theme: TenantThemeResponse | null }) {
  const palette = theme?.primaryColor
    ? buildTenantPalette(theme.primaryColor)
    : null;

  if (!palette) return null;

  const { light, dark } = palette;

  const css = `
:root {
  --brand: ${light.text};
  --brand-hover: ${light.textHover};
  --brand-soft: ${light.soft};
  --brand-line: ${light.line};
  --brand-foreground: ${light.onText};
  --accent: ${light.soft};
  --accent-foreground: ${light.textHover};
  --ring: ${light.text};
  --primary: ${light.fill};
  --primary-foreground: ${light.onFill};
  --chart-1: ${light.text};
  --sidebar-primary: ${light.fill};
  --sidebar-primary-foreground: ${light.onFill};
  --sidebar-ring: ${light.text};
}
.dark {
  --brand: ${dark.text};
  --brand-hover: ${dark.textHover};
  --brand-soft: ${dark.soft};
  --brand-line: ${dark.line};
  --brand-foreground: ${dark.onText};
  --accent: ${dark.soft};
  --accent-foreground: ${dark.text};
  --ring: ${dark.text};
  --primary: ${dark.fill};
  --primary-foreground: ${dark.onFill};
  --chart-1: ${dark.text};
  --sidebar-primary: ${dark.fill};
  --sidebar-primary-foreground: ${dark.onFill};
  --sidebar-ring: ${dark.text};
}
`.trim();

  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
