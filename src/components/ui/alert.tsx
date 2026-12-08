import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const alertVariants = cva(
  "relative w-full rounded-xl border px-4 py-3 text-[13px] leading-5 [&>svg~*]:pl-7 [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-3.5 [&>svg]:size-4",
  {
    variants: {
      variant: {
        default: "border-border bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] [&>svg]:text-muted-foreground",
        destructive: "border-destructive/20 bg-destructive/[0.06] text-destructive [&>svg]:text-destructive dark:bg-destructive/10",
        success: "border-success/20 bg-success/[0.06] text-success [&>svg]:text-success dark:bg-success/10",
        warning: "border-warning/20 bg-warning/[0.06] text-warning [&>svg]:text-warning dark:bg-warning/10",
        info: "border-info/20 bg-info/[0.06] text-info [&>svg]:text-info dark:bg-info/10",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
  <div ref={ref} role="alert" className={cn(alertVariants({ variant }), className)} {...props} />
))
Alert.displayName = "Alert"

const AlertTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h5 ref={ref} className={cn("mb-0.5 font-medium leading-5 tracking-[-0.005em]", className)} {...props} />
  ),
)
AlertTitle.displayName = "AlertTitle"

const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("text-[13px] leading-5 opacity-85", className)} {...props} />
))
AlertDescription.displayName = "AlertDescription"

export { Alert, AlertTitle, AlertDescription }
