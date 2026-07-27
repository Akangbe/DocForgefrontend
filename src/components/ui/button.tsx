import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * Hover states are derived with color-mix against the canvas rather than by
 * dropping opacity. Opacity washes a solid button out against the page and is
 * the single most common tell of a template; mixing toward the background
 * keeps the fill solid and works in both themes without a second class.
 */
const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 items-center justify-center gap-1.5",
    "rounded-lg border border-transparent bg-clip-padding whitespace-nowrap select-none",
    "text-sm font-medium tracking-[-0.006em]",
    "transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out-quint",
    "outline-none focus-ring",
    "active:not-aria-[haspopup]:translate-y-px",
    "disabled:pointer-events-none disabled:opacity-45",
    "aria-invalid:border-destructive aria-invalid:outline-destructive",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        /* Ink. The one true primary action. The inset highlight along the top
           edge is what makes a solid fill read as a physical control. */
        default: [
          "bg-primary text-primary-foreground shadow-xs",
          "shadow-[inset_0_1px_0_0_oklch(1_0_0/0.10),var(--shadow-xs)]",
          "hover:bg-[color-mix(in_oklch,var(--primary),var(--background)_14%)]",
        ],
        /* Brand indigo. Reserved for moments that must be unmistakably the
           product's own colour — never used next to a default button. */
        brand: [
          "bg-brand text-brand-foreground",
          "shadow-[inset_0_1px_0_0_oklch(1_0_0/0.14),var(--shadow-xs)]",
          "hover:bg-brand-hover",
        ],
        outline: [
          "border-line-strong bg-surface text-fg shadow-xs",
          "hover:bg-surface-hover hover:border-line-strong",
          "aria-expanded:bg-surface-hover",
        ],
        secondary: [
          "bg-secondary text-secondary-foreground",
          "hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_6%)]",
          "aria-expanded:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_6%)]",
        ],
        ghost: [
          "text-fg-muted",
          "hover:bg-surface-hover hover:text-fg",
          "aria-expanded:bg-surface-hover aria-expanded:text-fg",
        ],
        destructive: [
          "bg-destructive/10 text-destructive",
          "hover:bg-destructive/16",
          "focus-ring-destructive",
        ],
        link: "text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand",
      },
      size: {
        default: "h-8 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-md px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-md px-2.5 text-[0.8125rem] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 px-3.5",
        /* Marketing scale. Only used on landing, pricing and auth. */
        xl: "h-11 gap-2 rounded-[10px] px-5 text-[0.9375rem]",
        icon: "size-8",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7 rounded-md [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
