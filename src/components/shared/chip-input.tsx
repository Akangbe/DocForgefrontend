"use client";

import * as React from "react";
import { Loader2, X } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Multi-value entry as chips.
 *
 * Replaces the one-dialog-per-value pattern, which for a typical candidate
 * with a dozen skills meant twelve modal round-trips before the profile was
 * usable. Here the whole list is one field: type and press Enter or comma,
 * or paste "Go, Rust, Python" and get three chips at once.
 *
 * Backspace on an empty input removes the last chip — the convention every
 * tag input follows, and the thing users reach for without being told.
 */
export function ChipInput({
  values,
  onAdd,
  onRemove,
  pending = [],
  placeholder = "Type and press Enter",
  maxLength = 80,
  disabled,
  className,
  id,
  "aria-label": ariaLabel,
}: {
  values: string[];
  /** Receives one or more values — a paste can yield many at once. */
  onAdd: (values: string[]) => void;
  onRemove: (value: string, index: number) => void;
  /** Values currently being written to the server. */
  pending?: string[];
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
  className?: string;
  id?: string;
  "aria-label"?: string;
}) {
  const [draft, setDraft] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const existing = React.useMemo(
    () => new Set(values.map((v) => v.toLowerCase())),
    [values]
  );

  /** Splits, trims, de-dupes against both the list and the batch itself. */
  const commit = React.useCallback(
    (raw: string) => {
      const parts = raw
        .split(/[,;\n\t]/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => p.slice(0, maxLength));

      const seen = new Set<string>();
      const fresh = parts.filter((p) => {
        const key = p.toLowerCase();
        if (existing.has(key) || seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      if (fresh.length) onAdd(fresh);
      setDraft("");
    },
    [existing, maxLength, onAdd]
  );

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (draft.trim()) commit(draft);
      return;
    }
    if (e.key === "Backspace" && !draft && values.length > 0) {
      e.preventDefault();
      const last = values.length - 1;
      onRemove(values[last], last);
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData("text");
    if (!/[,;\n\t]/.test(text)) return;
    e.preventDefault();
    commit(text);
  }

  return (
    <div
      className={cn(
        "flex min-h-9 w-full flex-wrap items-center gap-1.5 rounded-lg border border-input bg-surface px-2 py-1.5 shadow-xs",
        "transition-[border-color,box-shadow] duration-150 ease-out-quint",
        "focus-within:border-brand focus-within:outline-2 focus-within:-outline-offset-1 focus-within:outline-brand/35",
        disabled && "pointer-events-none opacity-60",
        className
      )}
      /* Clicking anywhere in the field focuses the input, so the whole box
         behaves like one control rather than a box containing one. */
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          e.preventDefault();
          inputRef.current?.focus();
        }
      }}
    >
      {values.map((value, index) => {
        const isPending = pending.includes(value);
        return (
          <span
            key={`${value}-${index}`}
            className={cn(
              "inline-flex h-6 items-center gap-1 rounded-md border border-line bg-surface-sunken pr-1 pl-2 text-xs text-fg",
              isPending && "opacity-60"
            )}
          >
            {value}
            <button
              type="button"
              aria-label={`Remove ${value}`}
              disabled={isPending}
              onClick={() => onRemove(value, index)}
              className="focus-ring flex size-4 items-center justify-center rounded-sm text-fg-faint transition-colors hover:bg-fg/10 hover:text-fg disabled:pointer-events-none"
            >
              {isPending ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <X className="size-3" />
              )}
            </button>
          </span>
        );
      })}

      <input
        ref={inputRef}
        id={id}
        aria-label={ariaLabel}
        value={draft}
        disabled={disabled}
        maxLength={maxLength}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        /* Committing on blur stops a half-typed value being silently lost
           when the user tabs away or clicks Save. */
        onBlur={() => draft.trim() && commit(draft)}
        placeholder={values.length === 0 ? placeholder : ""}
        className="h-6 min-w-32 flex-1 bg-transparent text-sm outline-none placeholder:text-fg-faint"
      />
    </div>
  );
}
