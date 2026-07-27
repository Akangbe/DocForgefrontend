import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * 36px tall — one step above the shadcn default. Form fields are where trust
 * is won or lost, so they get the extra height and a crisp two-tone focus
 * state (brand border + brand outline) instead of a diffuse glow.
 */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-lg border border-input bg-surface px-3 py-1 text-base shadow-xs",
        "transition-[border-color,box-shadow,background-color] duration-150 ease-out-quint",
        "outline-none placeholder:text-fg-faint md:text-sm",
        "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-fg",
        "hover:border-fg-faint/60",
        "focus-visible:border-brand focus-ring-field",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:opacity-60",
        "aria-invalid:border-destructive aria-invalid:focus-ring-destructive-field",
        "dark:bg-surface-sunken/60",
        className
      )}
      {...props}
    />
  )
}

export { Input }
