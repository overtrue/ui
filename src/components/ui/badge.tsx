import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex h-5 shrink-0 items-center gap-1 rounded-full border px-2 text-[12px] leading-none font-medium whitespace-nowrap tabular-nums transition-colors focus:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/20 [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        workspace: "",
        default: "border-transparent bg-foreground text-background",
        secondary: "border-transparent bg-muted text-foreground dark:bg-white/[0.08]",
        destructive: "border-transparent bg-destructive text-destructive-foreground",
        success: "border-transparent bg-success text-success-foreground",
        warning: "border-transparent bg-warning text-warning-foreground",
        info: "border-transparent bg-info text-info-foreground",
        outline: "border-border bg-transparent text-foreground",
        soft: "border-transparent bg-primary/10 text-primary dark:bg-primary/15",
        "soft-success": "border-transparent bg-success/10 text-success dark:bg-success/15",
        "soft-warning": "border-transparent bg-warning/10 text-warning dark:bg-warning/15",
        "soft-danger": "border-transparent bg-destructive/10 text-destructive dark:bg-destructive/15",
        "soft-info": "border-transparent bg-info/10 text-info dark:bg-info/15",
        light: "border-transparent bg-muted text-muted-foreground dark:bg-white/[0.06]",
        azure: "border-transparent bg-info/10 text-info dark:bg-info/15",
      },
      shape: {
        default: "rounded-full",
        pill: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      shape: "default",
    },
  },
)

export interface BadgeProps
  extends
    React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, shape, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={
        variant === "workspace"
          ? className
          : cn(badgeVariants({ variant, shape }), className)
      }
      {...props}
    />
  )
}

export { Badge, badgeVariants }
