"use client";

import Link from "next/link";
import { MoreHorizontal, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/utils/format";

interface DocumentRowProps {
  href: string;
  title: string;
  metaLine?: string;
  updatedAt?: string;
  onDelete: () => void;
  extraActions?: React.ReactNode;
}

/**
 * Rows, not cards. A list of documents is tabular data; giving each entry a
 * border, a radius and a shadow triples the visual noise and halves the
 * number of items on screen. Here the list is one bordered surface and each
 * row is a 56px band separated by a hairline — scannable, dense, and it makes
 * the collection read as a system of record.
 *
 * The whole row is the click target via a stretched overlay link, so the
 * action menu can sit inside it without nesting interactive elements.
 */
export function DocumentRow({
  href,
  title,
  metaLine,
  updatedAt,
  onDelete,
  extraActions,
}: DocumentRowProps) {
  return (
    <div className="group/row relative flex items-center gap-4 px-4 py-3 transition-colors duration-150 ease-out-quint hover:bg-surface-hover">
      <div className="min-w-0 flex-1">
        <Link
          href={href}
          className="text-[0.875rem] font-medium text-fg outline-none before:absolute before:inset-0 before:content-[''] focus-visible:underline focus-visible:decoration-brand focus-visible:underline-offset-4"
        >
          <span className="line-clamp-1">{title}</span>
        </Link>
        {metaLine && (
          <p className="mt-0.5 line-clamp-1 text-xs text-fg-subtle">{metaLine}</p>
        )}
      </div>

      <time className="hidden shrink-0 text-xs text-fg-subtle tabular sm:block">
        {formatRelativeTime(updatedAt)}
      </time>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Actions for ${title}`}
            className={cn(
              "relative shrink-0 text-fg-faint",
              /* Revealed on hover and keyboard focus, always present for
                 touch where there is no hover state to rely on. */
              "opacity-100 sm:opacity-0",
              "group-hover/row:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100"
            )}
          >
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem asChild>
            <Link href={href}>Open</Link>
          </DropdownMenuItem>
          {extraActions}
          <DropdownMenuItem variant="destructive" onSelect={onDelete}>
            <Trash2 className="size-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/**
 * The container that turns rows into a list. Kept separate so pages can
 * choose between a bordered panel and a bare list inside an existing card.
 */
export function DocumentList({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface shadow-xs",
        className
      )}
    >
      {children}
    </div>
  );
}
