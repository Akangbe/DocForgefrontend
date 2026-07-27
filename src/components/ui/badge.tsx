import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * Rectangular with a small radius rather than a full pill. Pills read as
 * decorative; a tight-radius tag reads as metadata, which is what a badge
 * almost always is. Soft variants pair a 10%-alpha tint with a hairline of
 * the same hue so they sit on white and on dark without restyling.
 */
const badgeVariants = cva(
  [
    "group/badge inline-flex h-5.5 w-fit shrink-0 items-center justify-center gap-1",
    "overflow-hidden rounded-md border px-1.5",
    "text-[0.6875rem] leading-none font-medium tracking-[0.005em] whitespace-nowrap",
    "transition-colors duration-150 ease-out-quint",
    "focus-ring",
    "[&>svg]:pointer-events-none [&>svg]:size-3!",
  ],
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        brand: "border-brand-line bg-brand-soft text-accent-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "border-line bg-surface text-fg-muted",
        muted: "border-transparent bg-surface-sunken text-fg-muted",
        success: "border-success/25 bg-success/10 text-success",
        warning: "border-warning/30 bg-warning/12 text-warning",
        destructive: "border-destructive/25 bg-destructive/10 text-destructive",
        ghost: "border-transparent text-fg-muted hover:bg-surface-hover",
        link: "border-transparent text-brand underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
