import * as React from "react"
import { cn } from "@/lib/utils"

/** Shared control surface, with visible focus and validation states in either theme. */
const controlBase =
  "flex w-full min-w-0 rounded-lg border border-border bg-card px-3 py-2 text-base leading-5 text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] placeholder:text-muted-foreground/80 transition-[border-color,box-shadow,background-color] duration-150 ease-out outline-none hover:border-input focus:border-ring/70 focus:ring-[3px] focus:ring-ring/20 [&:user-invalid]:border-destructive/70 [&:user-invalid]:ring-[3px] [&:user-invalid]:ring-destructive/20 aria-invalid:border-destructive/70 aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 disabled:cursor-not-allowed disabled:bg-muted/60 disabled:text-muted-foreground disabled:shadow-none dark:bg-white/[0.03] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.03)] sm:text-[13px] motion-reduce:transition-none file:mr-3 file:border-0 file:bg-transparent file:text-[13px] file:font-medium file:text-foreground"
  "flex w-full min-w-0 rounded-md border border-input bg-card px-3 py-2 text-base leading-5 text-foreground shadow-xs placeholder:text-muted-foreground transition-[border-color,box-shadow] outline-none focus:border-ring focus:ring-2 focus:ring-ring/20 [&:user-invalid]:border-destructive [&:user-invalid]:ring-2 [&:user-invalid]:ring-destructive/20 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none sm:text-sm motion-reduce:transition-none"

const Input = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<"input"> & { appearance?: "default" | "workspace" }
>(({ className, appearance, ...props }, ref) => (
  <input
    ref={ref}
    className={
      appearance === "workspace"
        ? className
        : cn(controlBase, "h-[34px] py-1.5", className)
    }
    {...props}
  />
))
Input.displayName = "Input"

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea"> & { appearance?: "default" | "workspace" }
>(({ className, appearance, ...props }, ref) => (
  <textarea
    ref={ref}
    className={
      appearance === "workspace"
        ? className
        : cn(controlBase, "min-h-[84px] resize-y py-2 leading-[1.55]", className)
    }
    {...props}
  />
))
Textarea.displayName = "Textarea"

export { Input, Textarea, controlBase }
