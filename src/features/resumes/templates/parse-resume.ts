/**
 * Markdown → structured résumé model.
 *
 * The API stores a résumé as a single Markdown string, so templates cannot
 * bind to fields directly. This parser recovers the structure a template
 * needs — who the person is, how to reach them, and which sections hold
 * which entries — from the shape that generated résumés actually take.
 *
 * It is deliberately tolerant. Generated Markdown varies between runs, so
 * every rule here degrades to something reasonable rather than dropping
 * content: an unrecognised heading becomes a generic section, an entry with
 * no parseable date keeps its whole line as the title, and anything before
 * the first heading is still captured.
 */

export type ContactKind = "email" | "phone" | "link" | "location" | "text";

export interface ContactItem {
  kind: ContactKind;
  value: string;
  href?: string;
}

export interface ResumeEntry {
  /** Role, degree, project name. */
  title?: string;
  /** Employer, institution, publisher. */
  org?: string;
  /** Dates, location — whatever qualified the entry. */
  meta?: string;
  bullets: string[];
  body: string[];
}

export type SectionKind =
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "generic";

export interface ResumeSection {
  id: string;
  heading: string;
  kind: SectionKind;
  entries: ResumeEntry[];
  /** Bullets that belong to the section itself, not to an entry. */
  bullets: string[];
  body: string[];
}

export interface ResumeDocument {
  name?: string;
  headline?: string;
  contacts: ContactItem[];
  sections: ResumeSection[];
  isEmpty: boolean;
}

/* ------------------------------------------------------------------ utils */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^(https?:\/\/|www\.)\S+$/i;
const BARE_DOMAIN_RE =
  /^(?:[a-z0-9-]+\.)+(?:com|org|net|io|dev|me|co|app|ai|edu|gov|uk|de|ng)(?:\/\S*)?$/i;
const PHONE_RE = /^[+(]?[\d][\d\s().+-]{6,}$/;

/** Order matters: the longest separators must be tried first. */
const CONTACT_SEPARATORS = /\s*(?:\||•|·|—|–|•)\s*/;

function stripInlineMarks(value: string): string {
  return value
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/`([^`]*)`/g, "$1")
    .trim();
}

function classifyContact(raw: string): ContactItem | undefined {
  const linkMatch = raw.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  if (linkMatch) {
    return { kind: "link", value: linkMatch[1].trim(), href: linkMatch[2].trim() };
  }

  const value = stripInlineMarks(raw);
  if (!value) return undefined;

  if (EMAIL_RE.test(value)) {
    return { kind: "email", value, href: `mailto:${value}` };
  }
  if (URL_RE.test(value) || BARE_DOMAIN_RE.test(value)) {
    const href = value.startsWith("http") ? value : `https://${value}`;
    return { kind: "link", value: value.replace(/^https?:\/\//, ""), href };
  }
  if (PHONE_RE.test(value) && (value.match(/\d/g) ?? []).length >= 7) {
    return { kind: "phone", value, href: `tel:${value.replace(/[^\d+]/g, "")}` };
  }
  /* A short fragment containing a comma is almost always "City, Country". */
  if (value.includes(",") && value.length <= 48) {
    return { kind: "location", value };
  }
  return { kind: "text", value };
}

function parseContactLine(line: string): ContactItem[] {
  return line
    .split(CONTACT_SEPARATORS)
    .map((part) => part.trim())
    .filter(Boolean)
    .map(classifyContact)
    .filter((c): c is ContactItem => Boolean(c));
}

/**
 * Prefix matches — no trailing \b. A closing word boundary would require the
 * keyword to end the word, so "Certifications" would fail to match
 * "certificat" and fall through to generic.
 */
const SECTION_KEYWORDS: [SectionKind, RegExp][] = [
  ["summary", /\b(summary|profile|objective|about|overview|statement)/i],
  ["projects", /\b(projects?\b|portfolio|selected work)/i],
  ["experience", /\b(experience|employment|work|history|career|position)/i],
  ["education", /\b(education|academic|qualification|schooling)/i],
  ["skills", /\b(skill|competenc|technolog|tool|expertise|proficienc|stack)/i],
  ["certifications", /\b(certificat|licen[cs]|award|honou?r|publication)/i],
];

function classifySection(heading: string): SectionKind {
  for (const [kind, re] of SECTION_KEYWORDS) {
    if (re.test(heading)) return kind;
  }
  return "generic";
}

/**
 * "Product Manager — Northwind" / "Product Manager at Northwind" → parts.
 *
 * Only meaningful where an entry genuinely has a role and an organisation.
 * In a certifications or awards list the heading is a single credential name
 * — "AWS Solutions Architect – Professional" — and splitting it on the dash
 * would invent an employer that does not exist.
 */
const SPLITTABLE_KINDS: SectionKind[] = ["experience", "education", "projects"];

function splitTitleAndOrg(
  raw: string,
  kind: SectionKind
): { title: string; org?: string } {
  const text = stripInlineMarks(raw);
  if (!SPLITTABLE_KINDS.includes(kind)) return { title: text };

  const dashed = text.split(/\s+(?:—|–|\||·|•)\s+/);
  if (dashed.length > 1) {
    return { title: dashed[0].trim(), org: dashed.slice(1).join(" · ").trim() };
  }

  const at = text.match(/^(.+?)\s+(?:at|@)\s+(.+)$/i);
  if (at) return { title: at[1].trim(), org: at[2].trim() };

  /* A comma only separates role from employer when there is exactly one, so
     "Senior Engineer, Payments, Berlin" is left intact rather than mangled. */
  const commas = text.split(",");
  if (commas.length === 2 && commas[1].trim().length <= 40) {
    return { title: commas[0].trim(), org: commas[1].trim() };
  }

  return { title: text };
}

const DATE_LINE_RE =
  /(\b(19|20)\d{2}\b|present|current|ongoing|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b)/i;

/** A meta line is short, date-bearing, and not a sentence. */
function looksLikeMeta(line: string): boolean {
  const text = stripInlineMarks(line);
  if (!text || text.length > 90) return false;
  if (/^[*_].*[*_]$/.test(line.trim())) return true;
  return DATE_LINE_RE.test(text) && !/[.!?]\s/.test(text);
}

/** "**Title**" alone, or "**Title** — rest" / "**Title**, rest" / "**Title** | rest". */
function isBoldEntryLine(line: string): boolean {
  return /^\*\*[^*]+\*\*\s*(?:(?:—|–|-|\||·|,|at\b)\s*.*)?$/i.test(line);
}

/** A short name-like line: no sentence punctuation, no date, not a bullet. */
function looksLikeOrg(line: string): boolean {
  const text = stripInlineMarks(line);
  if (!text || text.length > 80 || isBullet(line)) return false;
  if (/[.!?:]\s|[.!?:]$/.test(text)) return false;
  return !looksLikeMeta(line);
}

function isBullet(line: string): boolean {
  return /^\s*([-*+]|\d+[.)])\s+/.test(line);
}

function bulletText(line: string): string {
  return line.replace(/^\s*([-*+]|\d+[.)])\s+/, "").trim();
}

function slug(value: string, index: number): string {
  const base = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base ? `${base}-${index}` : `section-${index}`;
}

function emptyEntry(): ResumeEntry {
  return { bullets: [], body: [] };
}

function entryHasContent(entry: ResumeEntry): boolean {
  return Boolean(
    entry.title || entry.org || entry.meta || entry.bullets.length || entry.body.length
  );
}

/* ----------------------------------------------------------------- parser */

/**
 * Generators frequently return the whole document wrapped in a fenced code
 * block — ```markdown … ``` — and that fence is not part of the résumé. Left
 * in, the opening fence is read as the very first line of the preamble and
 * becomes the candidate's name.
 *
 * Only a fence that wraps the *entire* document is removed, so a genuine code
 * sample inside a résumé is left alone.
 */
function unwrapCodeFence(source: string): string {
  const trimmed = source.trim();
  if (!trimmed.startsWith("```")) return source;

  const lines = trimmed.split("\n");
  const opening = lines[0].trim();

  /* The opening line must be the fence alone, optionally with a language. */
  if (!/^`{3,}[a-zA-Z0-9_-]*$/.test(opening)) return source;

  let end = lines.length - 1;
  while (end > 0 && lines[end].trim() === "") end--;

  const hasClosing = end > 0 && /^`{3,}$/.test(lines[end].trim());
  return lines.slice(1, hasClosing ? end : undefined).join("\n");
}

export function parseResume(markdown: string): ResumeDocument {
  const source = unwrapCodeFence((markdown ?? "").replace(/\r\n?/g, "\n"));
  const lines = source.split("\n");

  const doc: ResumeDocument = {
    contacts: [],
    sections: [],
    isEmpty: source.trim().length === 0,
  };

  /* Everything before the first ## heading is the masthead: name, optional
     headline, and one or more contact lines. */
  let cursor = 0;
  const preamble: string[] = [];

  for (; cursor < lines.length; cursor++) {
    const line = lines[cursor];
    if (/^#{2,}\s/.test(line)) break;
    preamble.push(line);
  }

  const preambleLines = preamble.map((l) => l.trim()).filter(Boolean);

  for (const line of preambleLines) {
    const h1 = line.match(/^#\s+(.*)$/);
    if (h1 && !doc.name) {
      doc.name = stripInlineMarks(h1[1]);
      continue;
    }
    if (/^(-{3,}|_{3,}|\*{3,})$/.test(line)) continue;

    const cleaned = line.replace(/^#+\s*/, "");
    const contacts = parseContactLine(cleaned);
    const structured = contacts.filter((c) => c.kind !== "text");

    /* A line of real contact tokens is the contact row. A single plain
       fragment directly under the name is the professional headline. */
    if (structured.length > 0 || contacts.length > 1) {
      const items = [...contacts];

      /* Generated rows sometimes repeat the name first ("Jane Doe | +234…"),
         which templates would then print a second time as the headline. */
      if (doc.name && items[0]?.kind === "text" && sameText(items[0].value, doc.name)) {
        items.shift();
      }

      /* Contact rows very often lead with the job title —
         "Senior PM | Berlin | me@example.com". That first plain fragment is
         the headline, not a contact detail, and templates set it far more
         prominently than the rest of the row. */
      if (!doc.headline && items.length > 1 && items[0].kind === "text") {
        doc.headline = items.shift()!.value;
      }

      doc.contacts.push(...items);
    } else if (!doc.name) {
      doc.name = stripInlineMarks(cleaned);
    } else if (sameText(stripInlineMarks(cleaned), doc.name)) {
      continue;
    } else if (!doc.headline) {
      doc.headline = stripInlineMarks(cleaned);
    } else {
      doc.contacts.push(...contacts);
    }
  }

  /* Sections. */
  let section: ResumeSection | undefined;
  let entry: ResumeEntry | undefined;
  let paragraph: string[] = [];

  const flushParagraph = () => {
    const text = paragraph.join(" ").trim();
    paragraph = [];
    if (!text) return;
    if (entry) entry.body.push(text);
    else if (section) section.body.push(text);
  };

  const flushEntry = () => {
    flushParagraph();
    if (entry && section && entryHasContent(entry)) section.entries.push(entry);
    entry = undefined;
  };

  const flushSection = () => {
    flushEntry();
    if (section) doc.sections.push(section);
    section = undefined;
  };

  for (; cursor < lines.length; cursor++) {
    const line = lines[cursor];
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      continue;
    }

    const h2 = trimmed.match(/^##\s+(.*)$/);
    if (h2) {
      flushSection();
      const heading = stripInlineMarks(h2[1]);
      section = {
        id: slug(heading, doc.sections.length),
        heading,
        kind: classifySection(heading),
        entries: [],
        bullets: [],
        body: [],
      };
      continue;
    }

    const h3 = trimmed.match(/^#{3,}\s+(.*)$/);
    if (h3) {
      flushEntry();
      if (!section) {
        section = {
          id: slug("details", doc.sections.length),
          heading: "Details",
          kind: "generic",
          entries: [],
          bullets: [],
          body: [],
        };
      }
      const { title, org } = splitTitleAndOrg(h3[1], section.kind);
      entry = { ...emptyEntry(), title, org };
      continue;
    }

    if (/^(-{3,}|_{3,}|\*{3,})$/.test(trimmed)) {
      flushParagraph();
      continue;
    }

    /* The other common way to write an entry: a bold title line instead of a
       ### heading — "**Product Manager**" (company and dates on the lines
       below) or "**Product Manager** — Northwind". Models switch between the
       two, and people editing by hand use both, so either opens an entry. */
    if (section && SPLITTABLE_KINDS.includes(section.kind) && isBoldEntryLine(trimmed)) {
      flushEntry();
      const { title, org } = splitTitleAndOrg(trimmed, section.kind);
      entry = { ...emptyEntry(), title, org };
      continue;
    }

    /* "**Title**" then "Company" on its own line: the short plain line right
       under a title with no organisation yet is the organisation. */
    if (
      entry &&
      !entry.org &&
      !entry.meta &&
      !entry.bullets.length &&
      !entry.body.length &&
      section &&
      SPLITTABLE_KINDS.includes(section.kind) &&
      looksLikeOrg(trimmed)
    ) {
      entry.org = stripInlineMarks(trimmed);
      continue;
    }

    if (isBullet(trimmed)) {
      flushParagraph();
      const text = bulletText(trimmed);
      if (entry) entry.bullets.push(text);
      else if (section) section.bullets.push(text);
      continue;
    }

    /* A short date-bearing line immediately under an entry heading is that
       entry's meta rather than the first line of its description. */
    if (entry && !entry.meta && !entry.bullets.length && !entry.body.length && looksLikeMeta(trimmed)) {
      entry.meta = stripInlineMarks(trimmed);
      continue;
    }

    paragraph.push(trimmed);
  }

  flushSection();

  return doc;
}

/**
 * Skills sections are written either as bullets or as one comma-separated
 * line. Both normalise to a flat tag list so templates can render chips
 * without caring which form the generator produced.
 */
export function skillTags(section: ResumeSection): string[] {
  const raw = [
    ...section.bullets,
    ...section.body,
    ...section.entries.flatMap((e) => [
      ...(e.title ? [e.title] : []),
      ...e.bullets,
      ...e.body,
    ]),
  ];

  const tags = raw.flatMap((line) => {
    const withoutLabel = line.replace(/^\s*\*{0,2}[^:*]{2,30}\*{0,2}\s*:\s*/, "");
    return withoutLabel
      /* Never split on "/" — it is part of the skill far more often than it
         is a separator: A/B testing, CI/CD, TCP/IP, React/Next.js. */
      .split(/\s*(?:,|;|\||·|•)\s*/)
      /* A list written as a sentence ends in a full stop that isn't part of
         the last skill ("…, stakeholder reporting."). "Node.js" keeps its dot. */
      .map((t) => stripInlineMarks(t).replace(/\.+$/, ""))
      .filter(Boolean);
  });

  /* Long fragments are prose, not skills — keep them out of the chip row. */
  const usable = tags.filter((t) => t.length <= 42);
  return Array.from(new Set(usable.length ? usable : tags));
}

export function sectionsOfKind(
  doc: ResumeDocument,
  kinds: SectionKind[]
): ResumeSection[] {
  return doc.sections.filter((s) => kinds.includes(s.kind));
}

export function sectionsExcluding(
  doc: ResumeDocument,
  kinds: SectionKind[]
): ResumeSection[] {
  return doc.sections.filter((s) => !kinds.includes(s.kind));
}

function sameText(a: string, b: string): boolean {
  const norm = (v: string) => v.replace(/\s+/g, " ").trim().toLowerCase();
  return norm(a) === norm(b);
}
