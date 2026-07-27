"use client";

import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { useTenant } from "@/providers/tenant-provider";

/**
 * The mark is a custom glyph — two offset document edges forming a forge
 * notch — rather than a stock icon. A borrowed lucide icon in a rounded
 * square is the most recognisable signal of an unfinished product, and the
 * logo is the one place that cost is never worth paying.
 */
function Mark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={cn("size-full", className)}
    >
      <path
        d="M6.5 4.25h7.19c.4 0 .78.16 1.06.44l3.81 3.81c.28.28.44.66.44 1.06v10.19a1.5 1.5 0 0 1-1.5 1.5H6.5A1.5 1.5 0 0 1 5 19.75V5.75a1.5 1.5 0 0 1 1.5-1.5Z"
        className="fill-current opacity-95"
      />
      <path
        d="M13.75 4.4v3.85c0 .55.45 1 1 1h3.85"
        className="stroke-current opacity-40"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({
  className,
  href = "/",
  showWordmark = true,
}: {
  className?: string;
  href?: string;
  showWordmark?: boolean;
}) {
  const tenant = useTenant();

  return (
    <Link
      href={href}
      className={cn(
        "flex min-w-0 items-center gap-2 rounded-md outline-none focus-ring",
        className
      )}
    >
      {tenant.logoUrl ? (
        <span className="relative flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-[5px]">
          <Image
            src={tenant.logoUrl}
            alt=""
            fill
            sizes="24px"
            className="object-cover"
            unoptimized
          />
        </span>
      ) : (
        /* text-primary, not text-ink — a white-label tenant's colour reaches
           --primary, so the mark carries their brand rather than ours. */
        <span className="flex size-6 shrink-0 items-center justify-center text-primary">
          <Mark />
        </span>
      )}
      {showWordmark && (
        <span className="truncate text-[0.9375rem] font-semibold tracking-[-0.022em] text-fg">
          {tenant.name}
        </span>
      )}
    </Link>
  );
}
