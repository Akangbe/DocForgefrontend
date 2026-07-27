/* ------------------------------------------------------------- colour maths
 *
 * A tenant supplies exactly one hex. Every other step of the brand ramp is
 * derived from it here, in TypeScript, rather than with `color-mix` in the
 * emitted CSS.
 *
 * The reason is contrast. A fixed mix percentage cannot serve every input: a
 * near-black navy lightened by 22% is still too dark to read on a dark canvas,
 * while a bright gold darkened by the same amount is still too light to read
 * on white. Worse, the foreground colour would have to be computed against the
 * *result* of a mix that only exists in the browser. Doing the arithmetic on
 * the server means every emitted value is a concrete hex whose luminance —
 * and therefore whose correct text colour — is known.
 *
 * The critical distinction is that a brand colour plays two incompatible
 * roles, and they cannot share one value:
 *
 *   fill  a solid background (buttons, the logo mark). Any luminance works,
 *         because the text on top adapts to it. This keeps the tenant's exact
 *         colour, so their button really is their brand.
 *
 *   text  links, active nav, eyebrow numerals — drawn *on* the canvas. This
 *         must be clamped into a luminance band that clears 4.5:1 against the
 *         page, which for a light canvas means dark. Nobody can read yellow
 *         text on white, so a yellow brand yields a deep amber here while its
 *         buttons stay yellow.
 */

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

type Rgb = { r: number; g: number; b: number };

function hexToRgb(hex: string): Rgb {
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  };
}

function rgbToHex({ r, g, b }: Rgb): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${[r, g, b].map((v) => clamp(v).toString(16).padStart(2, "0")).join("")}`;
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** Linear sRGB blend. `t` is how much of `b` to take. */
function mix(a: string, b: string, t: number): string {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return rgbToHex({
    r: x.r + (y.r - x.r) * t,
    g: x.g + (y.g - x.g) * t,
    b: x.b + (y.b - x.b) * t,
  });
}

/**
 * Walks a colour toward white or black until it lands inside a luminance
 * band. Bisection rather than a fixed step, so the result is stable and stays
 * as close to the tenant's own hue as the band allows.
 */
function intoLuminanceBand(hex: string, min: number, max: number): string {
  const current = luminance(hex);
  if (current >= min && current <= max) return hex;

  const target = current < min ? "#ffffff" : "#000000";
  const goal = current < min ? min : max;

  let lo = 0;
  let hi = 1;
  let result = hex;

  for (let i = 0; i < 20; i++) {
    const t = (lo + hi) / 2;
    result = mix(hex, target, t);
    const l = luminance(result);
    if (current < min ? l < goal : l > goal) lo = t;
    else hi = t;
  }

  return result;
}

const NEAR_BLACK = "#0a0e1a";
const NEAR_WHITE = "#ffffff";

/**
 * The luminance at which near-black text overtakes white.
 *
 * Solving (1.05)/(L+0.05) = (L+0.05)/0.05 gives L ≈ 0.179. The value this
 * replaced was 0.5, which handed white text to every mid-tone colour and
 * produced ratios as poor as 3.0:1 on ordinary brand colours.
 */
const TEXT_CROSSOVER = 0.179;

/** Picks readable text (near-white or near-black) for a background hex. */
export function contrastTextColor(hex: string | undefined | null): string {
  if (!hex || !HEX_RE.test(hex)) return NEAR_WHITE;
  return luminance(hex) > TEXT_CROSSOVER ? NEAR_BLACK : NEAR_WHITE;
}

/* Bands chosen so brand-as-text clears 4.5:1 against each canvas:
   light canvas ≈ 0.945 luminance → text must sit at or below ≈ 0.17
   dark canvas  ≈ 0.007 luminance → text must sit at or above ≈ 0.21  */
const LIGHT_TEXT_BAND: [number, number] = [0, 0.155];
const DARK_TEXT_BAND: [number, number] = [0.3, 0.82];
const DARK_FILL_BAND: [number, number] = [0.16, 0.82];

export interface TenantScale {
  /** Solid background — keeps the tenant's true colour where it can. */
  fill: string;
  onFill: string;
  /** Clamped for legibility as text and icons on the canvas. */
  text: string;
  textHover: string;
  onText: string;
  /** Tints for chips, soft fills and hairlines. */
  soft: string;
  line: string;
}

export interface TenantPalette {
  light: TenantScale;
  dark: TenantScale;
}

export function buildTenantPalette(hex: string): TenantPalette | null {
  if (!HEX_RE.test(hex)) return null;

  /* Light: the fill is the tenant's colour untouched. */
  const lightFill = hex;
  const lightText = intoLuminanceBand(hex, ...LIGHT_TEXT_BAND);

  /* Dark: a very dark fill would disappear into a dark canvas, so it is
     lifted just enough to register as a control. */
  const darkFill = intoLuminanceBand(hex, ...DARK_FILL_BAND);
  const darkText = intoLuminanceBand(hex, ...DARK_TEXT_BAND);

  return {
    light: {
      fill: lightFill,
      onFill: contrastTextColor(lightFill),
      text: lightText,
      textHover: mix(lightText, "#000000", 0.18),
      onText: contrastTextColor(lightText),
      /* Tints mix from the original hue rather than the clamped text colour,
         so a yellow brand still yields a yellow chip. */
      soft: mix(hex, "#ffffff", 0.9),
      line: mix(hex, "#ffffff", 0.68),
    },
    dark: {
      fill: darkFill,
      onFill: contrastTextColor(darkFill),
      text: darkText,
      textHover: mix(darkText, "#ffffff", 0.2),
      onText: contrastTextColor(darkText),
      soft: mix(darkText, "#0d0e12", 0.78),
      line: mix(darkText, "#0d0e12", 0.55),
    },
  };
}
