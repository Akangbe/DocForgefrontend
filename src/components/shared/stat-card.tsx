import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
  hint?: string;
  /** Retained for call-site compatibility; only `accent` still tints. */
  accent?: "primary" | "accent" | "warning" | "success";
  className?: string;
}

/**
 * A statistic is a number, and the number is the only thing that should be
 * loud. The previous version gave every card a differently-coloured icon
 * chip, which read as decoration and flattened the hierarchy — four equally
 * shouting tiles say nothing. Here the icon recedes to a hairline glyph, the
 * label is a mono micro-label, and the value carries the full weight at
 * tabular figures so columns of numbers line up.
 */
export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  accent,
  className,
}: StatCardProps) {
  return (
    <div className={cn("relative px-5 py-4.5", className)}>
      <div className="flex items-center gap-1.5">
        <Icon
          className={cn(
            "size-3.5 shrink-0",
            accent === "accent" ? "text-brand" : "text-fg-faint"
          )}
          aria-hidden
        />
        <p className="eyebrow truncate text-fg-subtle">{label}</p>
      </div>
      <p
        data-numeric
        className="mt-2.5 text-[1.75rem] leading-none font-semibold tracking-[-0.028em] text-fg"
      >
        {value}
      </p>
      {hint && (
        <p className="mt-2 truncate text-xs leading-none text-fg-subtle">{hint}</p>
      )}
    </div>
  );
}

/**
 * Joins stat cells into one continuous instrument panel. A single bordered
 * container split by hairlines reads as a deliberate readout; the same cells
 * as separate shadowed cards read as clip art.
 *
 * The seams are drawn by letting the container's own background show through
 * a 1px grid gap rather than with divide-x/divide-y. Divide utilities follow
 * DOM order and so leave a missing edge wherever the grid wraps to a new row;
 * the gap technique is correct at every breakpoint and count.
 */
export function StatStrip({
  children,
  columns = 4,
  className,
}: {
  children: React.ReactNode;
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid gap-px overflow-hidden rounded-xl border border-line bg-line shadow-xs",
        "*:bg-surface",
        columns === 2 && "sm:grid-cols-2",
        columns === 3 && "sm:grid-cols-3",
        columns === 4 && "sm:grid-cols-2 lg:grid-cols-4",
        className
      )}
    >
      {children}
    </div>
  );
}
