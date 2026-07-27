import { cn } from "@/lib/utils";

interface PageHeaderProps {
  /** Mono micro-label above the title. Gives the page a location in the product. */
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  /** Rendered under the description — counts, filters, status. */
  meta?: React.ReactNode;
  className?: string;
}

/**
 * The page header sets the hierarchy for everything below it. Three moves
 * matter: the eyebrow gives orientation, the title is set tight and large
 * enough to actually lead, and the whole block closes with a hairline so the
 * page has a visible masthead instead of floating content.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  meta,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("border-b border-line pb-5", className)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          {eyebrow && <p className="eyebrow mb-2 text-fg-subtle">{eyebrow}</p>}
          <h1 className="truncate text-[1.375rem] leading-tight font-semibold tracking-[-0.02em] text-fg">
            {title}
          </h1>
          {description && (
            <p className="mt-1.5 max-w-2xl text-[0.8125rem] leading-relaxed text-fg-muted">
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        )}
      </div>
      {meta && <div className="mt-4">{meta}</div>}
    </div>
  );
}
