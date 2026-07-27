import * as React from "react";

import { DOC } from "./document-styles";
import { Inline } from "./inline";
import {
  skillTags,
  type ContactItem,
  type ResumeDocument,
  type ResumeEntry,
  type ResumeSection,
} from "./parse-resume";

export interface TemplateProps {
  doc: ResumeDocument;
  /** Resolved hex — templates never look up theme tokens. */
  accent: string;
}

/* ============================================================ shared atoms */

function Contacts({
  contacts,
  className,
  separator = "·",
  style,
}: {
  contacts: ContactItem[];
  className?: string;
  separator?: string;
  style?: React.CSSProperties;
}) {
  if (!contacts.length) return null;

  return (
    <p className={className} style={style}>
      {contacts.map((c, i) => (
        <React.Fragment key={`${c.value}-${i}`}>
          {i > 0 && (
            <span aria-hidden style={{ opacity: 0.45 }}>
              {` ${separator} `}
            </span>
          )}
          {c.href ? (
            <a href={c.href} className="underline decoration-transparent">
              {c.value}
            </a>
          ) : (
            c.value
          )}
        </React.Fragment>
      ))}
    </p>
  );
}

function Bullets({
  items,
  className,
  markerColor,
  gap = 3,
}: {
  items: string[];
  className?: string;
  markerColor: string;
  gap?: number;
}) {
  if (!items.length) return null;

  return (
    <ul className={className} style={{ marginTop: gap }}>
      {items.map((item, i) => (
        <li
          key={i}
          className="relative break-inside-avoid"
          style={{ paddingLeft: 12, marginTop: i === 0 ? 0 : gap }}
        >
          <span
            aria-hidden
            className="absolute"
            style={{
              left: 2,
              top: "0.52em",
              width: 3,
              height: 3,
              borderRadius: 999,
              background: markerColor,
            }}
          />
          <Inline text={item} />
        </li>
      ))}
    </ul>
  );
}

function Paragraphs({
  items,
  className,
  gap = 4,
}: {
  items: string[];
  className?: string;
  gap?: number;
}) {
  if (!items.length) return null;
  return (
    <>
      {items.map((text, i) => (
        <p key={i} className={className} style={{ marginTop: i === 0 ? 0 : gap }}>
          <Inline text={text} />
        </p>
      ))}
    </>
  );
}

/** Skills render as chips only when they parse into short tags. */
function SkillBody({
  section,
  accent,
  variant,
}: {
  section: ResumeSection;
  accent: string;
  variant: "chips" | "inline" | "columns";
}) {
  const tags = skillTags(section);
  if (!tags.length) return null;

  if (variant === "inline") {
    return (
      <p style={{ fontSize: 9.5, lineHeight: 1.65, color: DOC.body }}>
        {tags.join(" · ")}
      </p>
    );
  }

  if (variant === "columns") {
    return (
      <ul
        style={{
          fontSize: 9,
          lineHeight: 1.6,
          color: DOC.body,
          columnCount: 2,
          columnGap: 20,
        }}
      >
        {tags.map((t) => (
          <li key={t} className="break-inside-avoid">
            {t}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="flex flex-wrap" style={{ gap: 4 }}>
      {tags.map((t) => (
        <span
          key={t}
          className="break-inside-avoid"
          style={{
            fontSize: 8.5,
            lineHeight: 1,
            padding: "4px 7px",
            borderRadius: 3,
            border: `0.5px solid ${DOC.rule}`,
            background: DOC.wash,
            color: accent,
          }}
        >
          {t}
        </span>
      ))}
    </div>
  );
}

/** Falls back through every content shape a section may have. */
function SectionBody({
  section,
  accent,
  renderEntry,
  skillVariant,
  bulletClass,
  bodyClass,
}: {
  section: ResumeSection;
  accent: string;
  renderEntry: (entry: ResumeEntry, index: number) => React.ReactNode;
  skillVariant: "chips" | "inline" | "columns";
  bulletClass: string;
  bodyClass: string;
}) {
  if (section.kind === "skills") {
    return <SkillBody section={section} accent={accent} variant={skillVariant} />;
  }

  return (
    <>
      <Paragraphs items={section.body} className={bodyClass} />
      <Bullets items={section.bullets} className={bulletClass} markerColor={accent} />
      {section.entries.map(renderEntry)}
    </>
  );
}

/* ================================================================= CLASSIC */

export function ClassicTemplate({ doc, accent }: TemplateProps) {
  return (
    <div
      className="font-display"
      style={{ padding: "60px 68px 68px", color: DOC.body }}
    >
      <header className="text-center">
        {doc.name && (
          <h1
            style={{
              fontSize: 27,
              lineHeight: 1.1,
              fontWeight: 600,
              letterSpacing: "0.01em",
              color: accent,
            }}
          >
            {doc.name}
          </h1>
        )}
        {doc.headline && (
          <p
            style={{
              marginTop: 5,
              fontSize: 11,
              fontStyle: "italic",
              color: DOC.muted,
            }}
          >
            {doc.headline}
          </p>
        )}
        <Contacts
          contacts={doc.contacts}
          style={{ marginTop: 9, fontSize: 9.5, lineHeight: 1.6, color: DOC.muted }}
        />
      </header>

      <div
        aria-hidden
        style={{ marginTop: 18, height: 1.5, background: accent, opacity: 0.85 }}
      />

      {doc.sections.map((section) => (
        <section key={section.id} style={{ marginTop: 20 }}>
          <h2
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: accent,
              paddingBottom: 4,
              borderBottom: `0.75px solid ${DOC.ruleStrong}`,
            }}
          >
            {section.heading}
          </h2>

          <div style={{ marginTop: 9 }}>
            <SectionBody
              section={section}
              accent={accent}
              skillVariant="inline"
              bodyClass="text-[10px] leading-[1.62]"
              bulletClass="text-[10px] leading-[1.62]"
              renderEntry={(entry, i) => (
                <article
                  key={i}
                  className="break-inside-avoid"
                  style={{ marginTop: i === 0 ? 0 : 12 }}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 style={{ fontSize: 11, fontWeight: 600, color: DOC.ink }}>
                      {entry.title}
                      {entry.org && (
                        <span style={{ fontWeight: 400, color: DOC.muted }}>
                          {" — "}
                          {entry.org}
                        </span>
                      )}
                    </h3>
                    {entry.meta && (
                      <span
                        style={{
                          flexShrink: 0,
                          fontSize: 9,
                          fontStyle: "italic",
                          color: DOC.muted,
                        }}
                      >
                        {entry.meta}
                      </span>
                    )}
                  </div>
                  <Paragraphs
                    items={entry.body}
                    className="text-[10px] leading-[1.62]"
                  />
                  <Bullets
                    items={entry.bullets}
                    className="text-[10px] leading-[1.62]"
                    markerColor={accent}
                  />
                </article>
              )}
            />
          </div>
        </section>
      ))}
    </div>
  );
}

/* ================================================================== MODERN */

export function ModernTemplate({ doc, accent }: TemplateProps) {
  return (
    <div className="font-sans" style={{ padding: "58px 62px 66px", color: DOC.body }}>
      <header>
        {doc.name && (
          <h1
            style={{
              fontSize: 29,
              lineHeight: 1.05,
              fontWeight: 700,
              letterSpacing: "-0.025em",
              color: DOC.ink,
            }}
          >
            {doc.name}
          </h1>
        )}
        {doc.headline && (
          <p
            style={{
              marginTop: 6,
              fontSize: 11.5,
              fontWeight: 500,
              letterSpacing: "-0.005em",
              color: accent,
            }}
          >
            {doc.headline}
          </p>
        )}
        <Contacts
          contacts={doc.contacts}
          separator="·"
          style={{ marginTop: 10, fontSize: 9, lineHeight: 1.7, color: DOC.muted }}
        />
      </header>

      {doc.sections.map((section) => (
        <section key={section.id} style={{ marginTop: 22 }}>
          <div className="flex items-center" style={{ gap: 9 }}>
            <h2
              style={{
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: accent,
              }}
            >
              {section.heading}
            </h2>
            <span
              aria-hidden
              style={{ flex: 1, height: 0.75, background: DOC.rule }}
            />
          </div>

          <div style={{ marginTop: 10 }}>
            <SectionBody
              section={section}
              accent={accent}
              skillVariant="chips"
              bodyClass="text-[9.5px] leading-[1.68]"
              bulletClass="text-[9.5px] leading-[1.68]"
              renderEntry={(entry, i) => (
                <article
                  key={i}
                  className="break-inside-avoid"
                  style={{ marginTop: i === 0 ? 0 : 13 }}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3
                      style={{
                        fontSize: 10.5,
                        fontWeight: 600,
                        letterSpacing: "-0.008em",
                        color: DOC.ink,
                      }}
                    >
                      {entry.title}
                    </h3>
                    {entry.meta && (
                      <span
                        style={{
                          flexShrink: 0,
                          fontSize: 8.5,
                          fontVariantNumeric: "tabular-nums",
                          color: DOC.faint,
                        }}
                      >
                        {entry.meta}
                      </span>
                    )}
                  </div>
                  {entry.org && (
                    <p
                      style={{
                        marginTop: 1,
                        fontSize: 9.5,
                        fontWeight: 500,
                        color: accent,
                      }}
                    >
                      {entry.org}
                    </p>
                  )}
                  <Paragraphs
                    items={entry.body}
                    className="text-[9.5px] leading-[1.68]"
                  />
                  <Bullets
                    items={entry.bullets}
                    className="text-[9.5px] leading-[1.68]"
                    markerColor={accent}
                  />
                </article>
              )}
            />
          </div>
        </section>
      ))}
    </div>
  );
}

/* =============================================================== EXECUTIVE */

const SIDEBAR_KINDS = ["skills", "education", "certifications"] as const;

export function ExecutiveTemplate({ doc, accent }: TemplateProps) {
  const sidebar = doc.sections.filter((s) =>
    (SIDEBAR_KINDS as readonly string[]).includes(s.kind)
  );
  const main = doc.sections.filter(
    (s) => !(SIDEBAR_KINDS as readonly string[]).includes(s.kind)
  );

  return (
    <div className="font-sans" style={{ color: DOC.body }}>
      <header
        style={{
          padding: "44px 56px 26px",
          borderBottom: `2px solid ${accent}`,
        }}
      >
        {doc.name && (
          <h1
            className="font-display"
            style={{
              fontSize: 30,
              lineHeight: 1.05,
              fontWeight: 600,
              letterSpacing: "-0.012em",
              color: DOC.ink,
            }}
          >
            {doc.name}
          </h1>
        )}
        {doc.headline && (
          <p
            style={{
              marginTop: 6,
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: accent,
            }}
          >
            {doc.headline}
          </p>
        )}
      </header>

      <div className="flex" style={{ alignItems: "stretch" }}>
        <aside
          style={{
            width: "33%",
            flexShrink: 0,
            padding: "26px 22px 40px 56px",
            borderRight: `0.75px solid ${DOC.rule}`,
          }}
        >
          {doc.contacts.length > 0 && (
            <section style={{ marginBottom: 20 }}>
              <SidebarHeading accent={accent}>Contact</SidebarHeading>
              <ul style={{ marginTop: 7 }}>
                {doc.contacts.map((c, i) => (
                  <li
                    key={`${c.value}-${i}`}
                    style={{
                      fontSize: 8.5,
                      lineHeight: 1.55,
                      color: DOC.body,
                      marginTop: i === 0 ? 0 : 4,
                      wordBreak: "break-word",
                    }}
                  >
                    {c.href ? (
                      <a href={c.href} className="underline decoration-transparent">
                        {c.value}
                      </a>
                    ) : (
                      c.value
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {sidebar.map((section) => (
            <section key={section.id} style={{ marginBottom: 20 }}>
              <SidebarHeading accent={accent}>{section.heading}</SidebarHeading>
              <div style={{ marginTop: 7 }}>
                <SectionBody
                  section={section}
                  accent={accent}
                  skillVariant="chips"
                  bodyClass="text-[8.5px] leading-[1.55]"
                  bulletClass="text-[8.5px] leading-[1.55]"
                  renderEntry={(entry, i) => (
                    <article
                      key={i}
                      className="break-inside-avoid"
                      style={{ marginTop: i === 0 ? 0 : 10 }}
                    >
                      <h3 style={{ fontSize: 9, fontWeight: 600, color: DOC.ink }}>
                        {entry.title}
                      </h3>
                      {entry.org && (
                        <p style={{ fontSize: 8.5, color: DOC.muted }}>{entry.org}</p>
                      )}
                      {entry.meta && (
                        <p style={{ fontSize: 8, color: DOC.faint }}>{entry.meta}</p>
                      )}
                      <Bullets
                        items={entry.bullets}
                        className="text-[8.5px] leading-[1.55]"
                        markerColor={accent}
                        gap={2}
                      />
                    </article>
                  )}
                />
              </div>
            </section>
          ))}
        </aside>

        <div style={{ flex: 1, minWidth: 0, padding: "26px 56px 44px 26px" }}>
          {main.map((section, index) => (
            <section key={section.id} style={{ marginTop: index === 0 ? 0 : 20 }}>
              <h2
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color: accent,
                  paddingBottom: 5,
                  borderBottom: `0.75px solid ${DOC.rule}`,
                }}
              >
                {section.heading}
              </h2>
              <div style={{ marginTop: 9 }}>
                <SectionBody
                  section={section}
                  accent={accent}
                  skillVariant="inline"
                  bodyClass="text-[9.5px] leading-[1.68]"
                  bulletClass="text-[9.5px] leading-[1.68]"
                  renderEntry={(entry, i) => (
                    <article
                      key={i}
                      className="break-inside-avoid"
                      style={{ marginTop: i === 0 ? 0 : 13 }}
                    >
                      <h3
                        style={{ fontSize: 10.5, fontWeight: 600, color: DOC.ink }}
                      >
                        {entry.title}
                      </h3>
                      <div
                        className="flex items-baseline justify-between gap-3"
                        style={{ marginTop: 1 }}
                      >
                        {entry.org && (
                          <p style={{ fontSize: 9.5, fontWeight: 500, color: accent }}>
                            {entry.org}
                          </p>
                        )}
                        {entry.meta && (
                          <span
                            style={{
                              flexShrink: 0,
                              fontSize: 8.5,
                              fontVariantNumeric: "tabular-nums",
                              color: DOC.faint,
                            }}
                          >
                            {entry.meta}
                          </span>
                        )}
                      </div>
                      <Paragraphs
                        items={entry.body}
                        className="text-[9.5px] leading-[1.68]"
                      />
                      <Bullets
                        items={entry.bullets}
                        className="text-[9.5px] leading-[1.68]"
                        markerColor={accent}
                      />
                    </article>
                  )}
                />
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

function SidebarHeading({
  children,
  accent,
}: {
  children: React.ReactNode;
  accent: string;
}) {
  return (
    <h2
      style={{
        fontSize: 8.5,
        fontWeight: 700,
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        color: accent,
      }}
    >
      {children}
    </h2>
  );
}

/* ================================================================= COMPACT */

export function CompactTemplate({ doc, accent }: TemplateProps) {
  return (
    <div className="font-sans" style={{ padding: "42px 48px 48px", color: DOC.body }}>
      <header
        className="flex items-end justify-between gap-6"
        style={{ paddingBottom: 8, borderBottom: `1.5px solid ${accent}` }}
      >
        <div style={{ minWidth: 0 }}>
          {doc.name && (
            <h1
              style={{
                fontSize: 22,
                lineHeight: 1.05,
                fontWeight: 700,
                letterSpacing: "-0.022em",
                color: DOC.ink,
              }}
            >
              {doc.name}
            </h1>
          )}
          {doc.headline && (
            <p style={{ marginTop: 2, fontSize: 9.5, fontWeight: 500, color: accent }}>
              {doc.headline}
            </p>
          )}
        </div>
        {/* Contact stacks in the corner so the header costs one line of
            vertical space instead of three. */}
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          {doc.contacts.slice(0, 4).map((c, i) => (
            <p
              key={`${c.value}-${i}`}
              style={{ fontSize: 8, lineHeight: 1.5, color: DOC.muted }}
            >
              {c.href ? (
                <a href={c.href} className="underline decoration-transparent">
                  {c.value}
                </a>
              ) : (
                c.value
              )}
            </p>
          ))}
        </div>
      </header>

      {doc.sections.map((section) => (
        <section key={section.id} style={{ marginTop: 13 }}>
          <h2
            style={{
              fontSize: 8.5,
              fontWeight: 700,
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              color: accent,
              marginBottom: 5,
            }}
          >
            {section.heading}
          </h2>

          <SectionBody
            section={section}
            accent={accent}
            skillVariant="columns"
            bodyClass="text-[8.5px] leading-[1.5]"
            bulletClass="text-[8.5px] leading-[1.5]"
            renderEntry={(entry, i) => (
              <article
                key={i}
                className="break-inside-avoid"
                style={{ marginTop: i === 0 ? 0 : 8 }}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 style={{ fontSize: 9.5, fontWeight: 600, color: DOC.ink }}>
                    {entry.title}
                    {entry.org && (
                      <span style={{ fontWeight: 500, color: accent }}>
                        {" · "}
                        {entry.org}
                      </span>
                    )}
                  </h3>
                  {entry.meta && (
                    <span
                      style={{
                        flexShrink: 0,
                        fontSize: 8,
                        fontVariantNumeric: "tabular-nums",
                        color: DOC.faint,
                      }}
                    >
                      {entry.meta}
                    </span>
                  )}
                </div>
                <Paragraphs
                  items={entry.body}
                  className="text-[8.5px] leading-[1.5]"
                  gap={3}
                />
                <Bullets
                  items={entry.bullets}
                  className="text-[8.5px] leading-[1.5]"
                  markerColor={accent}
                  gap={2}
                />
              </article>
            )}
          />
        </section>
      ))}
    </div>
  );
}
