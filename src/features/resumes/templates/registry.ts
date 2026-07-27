export type TemplateId = "classic" | "modern" | "executive" | "compact";

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  /** One line a user can actually choose on. */
  tagline: string;
  /** Who it is for — the deciding information. */
  bestFor: string;
  /** Shown as a small tag on the card. */
  traits: string[];
}

export const TEMPLATES: TemplateMeta[] = [
  {
    id: "classic",
    name: "Classic",
    tagline: "Centred masthead, serif throughout, ruled section headings.",
    bestFor: "Academia, law, medicine, government, graduate applications",
    traits: ["Serif", "One column"],
  },
  {
    id: "modern",
    name: "Modern",
    tagline: "Left-aligned, sans-serif, generous whitespace and a rule accent.",
    bestFor: "Technology, product, design, startups, consulting",
    traits: ["Sans", "One column"],
  },
  {
    id: "executive",
    name: "Executive",
    tagline: "Two columns with a sidebar for contact, skills and education.",
    bestFor: "Senior and leadership roles with a long track record",
    traits: ["Serif", "Two column"],
  },
  {
    id: "compact",
    name: "Compact",
    tagline: "Tighter type and leading to hold a dense history to one page.",
    bestFor: "Long careers, or anywhere a strict one-page limit applies",
    traits: ["Sans", "Dense"],
  },
];

export const DEFAULT_TEMPLATE: TemplateId = "modern";

/**
 * Accents are muted on purpose. A résumé is read by someone scanning dozens
 * in a sitting, and a saturated brand colour reads as noise; these are all
 * dark enough to stay legible when a recruiter prints in greyscale.
 */
export interface AccentMeta {
  id: AccentId;
  name: string;
  /** Plain hex so the printed sheet never depends on theme tokens. */
  hex: string;
}

export type AccentId = "ink" | "navy" | "burgundy" | "forest" | "slate";

export const ACCENTS: AccentMeta[] = [
  { id: "ink", name: "Ink", hex: "#111318" },
  { id: "navy", name: "Navy", hex: "#1c3a67" },
  { id: "burgundy", name: "Burgundy", hex: "#6b2137" },
  { id: "forest", name: "Forest", hex: "#1f4634" },
  { id: "slate", name: "Slate", hex: "#3f4855" },
];

export const DEFAULT_ACCENT: AccentId = "ink";

export function accentHex(id: AccentId): string {
  return ACCENTS.find((a) => a.id === id)?.hex ?? ACCENTS[0].hex;
}

export function templateMeta(id: TemplateId): TemplateMeta {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[1];
}
