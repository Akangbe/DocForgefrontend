import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

/**
 * An empty state is a first impression, not an error. The dashed border and
 * gray fill of the usual pattern make a new account look broken; this one is
 * a proper surface with a faint dot field, so day one looks intentional.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden rounded-xl border border-line bg-surface px-6 py-16 text-center",
        className
      )}
    >
      <div
        aria-hidden
        className="bg-dots pointer-events-none absolute inset-0 text-fg mask-fade-b opacity-45"
      />
      {Icon && (
        <div className="relative mb-4 flex size-10 items-center justify-center rounded-lg border border-line bg-surface text-fg-subtle shadow-xs">
          <Icon className="size-4.5" />
        </div>
      )}
      <h3 className="relative text-[0.9375rem] font-semibold tracking-[-0.011em] text-fg">
        {title}
      </h3>
      {description && (
        <p className="relative mt-1.5 max-w-sm text-[0.8125rem] leading-relaxed text-fg-muted">
          {description}
        </p>
      )}
      {action && <div className="relative mt-5">{action}</div>}
    </div>
  );
}
