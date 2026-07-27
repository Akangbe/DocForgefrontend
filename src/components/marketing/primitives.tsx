import { cn } from "@/lib/utils";

/**
 * One container width for the entire marketing site. 1200px with a 24/32px
 * gutter — wide enough for a two-column hero, narrow enough that body copy
 * never exceeds a comfortable measure.
 */
export function Container({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-[75rem] px-6 lg:px-8", className)}>
      {children}
    </div>
  );
}

/**
 * A numbered mono micro-label. The rule to its right is what turns a label
 * into a masthead — it anchors the section to the grid instead of leaving it
 * floating above the headline.
 */
export function Eyebrow({
  children,
  index,
  className,
  rule = true,
}: {
  children: React.ReactNode;
  index?: string;
  className?: string;
  rule?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      {index && <span className="eyebrow text-brand">{index}</span>}
      <span className="eyebrow text-fg-subtle">{children}</span>
      {rule && <span aria-hidden className="h-px flex-1 bg-line" />}
    </div>
  );
}

/**
 * Section headline. Defaults to the editorial serif because that is what
 * separates this page from every sans-serif SaaS template; `sans` is
 * available for places where the serif would compete with dense UI.
 */
export function SectionHeading({
  children,
  as: Tag = "h2",
  face = "serif",
  className,
}: {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3";
  face?: "serif" | "sans";
  className?: string;
}) {
  return (
    <Tag
      className={cn(
        "text-display-sm text-fg sm:text-display-md",
        face === "serif"
          ? "font-display font-normal"
          : "font-semibold tracking-[-0.024em]",
        className
      )}
    >
      {children}
    </Tag>
  );
}

export function SectionLede({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "max-w-xl text-[1.0625rem] leading-[1.65] text-fg-muted",
        className
      )}
    >
      {children}
    </p>
  );
}

/**
 * Vertical rhythm for the page. Sections are separated by hairlines rather
 * than by alternating background fills — the stripe pattern is the tell of a
 * template, and hairlines keep the page reading as one continuous document.
 */
export function Section({
  children,
  className,
  id,
  border = true,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  border?: boolean;
}) {
  return (
    <section
      id={id}
      className={cn(
        "py-20 sm:py-28",
        border && "border-b border-line",
        className
      )}
    >
      {children}
    </section>
  );
}
