"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { extractApiError } from "@/lib/http";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
  error?: unknown;
  title?: string;
  onRetry?: () => void;
  className?: string;
}

/**
 * Errors are stated, not shouted. A full red-tinted panel makes a transient
 * network blip look like data loss; a neutral surface with a single red glyph
 * conveys the same fact and keeps the user calm enough to hit retry.
 */
export function ErrorState({ error, title, onRetry, className }: ErrorStateProps) {
  const apiError = error ? extractApiError(error) : undefined;

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-line bg-surface px-6 py-14 text-center shadow-xs",
        className
      )}
    >
      <div className="mb-4 flex size-10 items-center justify-center rounded-lg border border-destructive/20 bg-destructive/8 text-destructive">
        <AlertTriangle className="size-4.5" />
      </div>
      <h3 className="text-[0.9375rem] font-semibold tracking-[-0.011em] text-fg">
        {title ?? "Something went wrong"}
      </h3>
      <p className="mt-1.5 max-w-sm text-[0.8125rem] leading-relaxed text-fg-muted">
        {apiError?.message ?? "An unexpected error occurred. Please try again."}
      </p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onRetry}>
          <RefreshCw className="size-3.5" />
          Try again
        </Button>
      )}
    </div>
  );
}
