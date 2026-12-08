import * as React from "react"
import { cn } from "@/lib/utils"

const Checkbox = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { checked?: boolean | "indeterminate"; onCheckedChange?: (v: boolean) => void }
>(({ className, checked = false, onCheckedChange, ...props }, ref) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={checked === "indeterminate" ? "mixed" : checked}
    ref={ref}
    onClick={() => onCheckedChange?.(checked !== true)}
    className={cn(
      "peer grid size-4 shrink-0 place-items-center rounded-[5px] border border-input bg-card shadow-[0_1px_2px_rgb(0_0_0/0.06)] transition-[background-color,border-color,box-shadow] duration-150 ease-out outline-none hover:border-muted-foreground/50 focus-visible:ring-[3px] focus-visible:ring-ring/20 focus-visible:border-ring/70 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white/[0.04] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.03)] motion-reduce:transition-none",
      checked && "border-primary bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(0_0_0/0.1)] hover:border-primary dark:bg-primary",
      className,
    )}
    {...props}
  >
    {checked ? (
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3">
        <path d={checked === "indeterminate" ? "M4 8h8" : "M3.75 8.25l2.75 2.75 5.75-6"} stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ) : null}
  </button>
))
Checkbox.displayName = "Checkbox"

export { Checkbox }
