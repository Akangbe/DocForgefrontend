"use client";

import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRelativeTime } from "@/utils/format";

interface RecentDocumentsCardProps {
  title: string;
  icon: LucideIcon;
  viewAllHref: string;
  newHref: string;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  items: { id: string; title: string; subtitle?: string; updatedAt?: string }[];
  emptyLabel: string;
}

/**
 * A panel with a real header bar and a hairline-separated list. The header
 * sits on the sunken surface so the panel has a visible masthead, and rows
 * are a fixed height so three panels side by side line up across columns —
 * ragged row heights between adjacent panels is what made the old dashboard
 * look assembled rather than designed.
 */
export function RecentDocumentsCard({
  title,
  icon: Icon,
  viewAllHref,
  newHref,
  isLoading,
  isError,
  onRetry,
  items,
  emptyLabel,
}: RecentDocumentsCardProps) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-line bg-surface-sunken/50 pr-1.5 pl-4">
        <div className="flex min-w-0 items-center gap-2">
          <Icon className="size-3.5 shrink-0 text-fg-faint" aria-hidden />
          <h2 className="truncate text-[0.8125rem] font-semibold tracking-[-0.008em] text-fg">
            {title}
          </h2>
        </div>
        <Button asChild variant="ghost" size="xs" className="shrink-0">
          <Link href={viewAllHref}>
            View all
            <ArrowRight className="size-3" />
          </Link>
        </Button>
      </div>

      <div className="flex-1">
        {isLoading ? (
          <div className="divide-y divide-line">
            {[68, 52, 60].map((w, i) => (
              <div key={i} className="space-y-2 px-4 py-3">
                <Skeleton className="h-3.5 rounded-sm" style={{ width: `${w}%` }} />
                <Skeleton className="h-2.5 w-1/3 rounded-sm" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <ErrorState onRetry={onRetry} className="border-0 py-10 shadow-none" />
        ) : items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
            <p className="text-[0.8125rem] text-fg-muted">{emptyLabel}</p>
            <Button asChild size="sm" variant="outline" className="mt-3">
              <Link href={newHref}>Create the first one</Link>
            </Button>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  href={`${viewAllHref}/${item.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 transition-colors duration-150 ease-out-quint hover:bg-surface-hover focus-ring-inset"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[0.8125rem] font-medium text-fg">
                      {item.title}
                    </p>
                    {item.subtitle && (
                      <p className="mt-0.5 truncate text-xs text-fg-subtle">
                        {item.subtitle}
                      </p>
                    )}
                  </div>
                  <time className="shrink-0 text-xs text-fg-faint tabular">
                    {formatRelativeTime(item.updatedAt)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
