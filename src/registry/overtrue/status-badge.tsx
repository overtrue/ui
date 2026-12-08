import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const variants = {
  success:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-600/10 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/10",
  warning:
    "bg-amber-500/10 text-amber-700 ring-amber-600/10 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/10",
  // Tinted text leans toward the foreground so it stays legible on its own tint.
  error:
    "bg-destructive/10 text-[color-mix(in_oklab,var(--color-destructive)_85%,var(--color-foreground))] ring-destructive/10 dark:ring-destructive/15",
  info: "bg-primary/10 text-[color-mix(in_oklab,var(--color-primary)_85%,var(--color-foreground))] ring-primary/10 dark:ring-primary/15",
  neutral:
    "bg-muted text-[color-mix(in_oklab,var(--color-muted-foreground)_85%,var(--color-foreground))] ring-border/60 dark:bg-muted/70",
};
const dots = {
  success: "bg-emerald-500 dark:bg-emerald-400",
  warning: "bg-amber-500 dark:bg-amber-400",
  error: "bg-destructive",
  info: "bg-primary",
  neutral: "bg-muted-foreground/70",
};
const styles = `@keyframes status-badge-pulse{0%{transform:scale(1);opacity:.6}70%,100%{transform:scale(2.75);opacity:0}}`;

export interface StatusBadgeProps
  extends Omit<ComponentProps<"span">, "children"> {
  children: ReactNode;
  variant?: keyof typeof variants;
  /** Pulse the dot softly for states that are happening right now. */
  live?: boolean;
}

export function StatusBadge({
  children,
  variant = "neutral",
  live = false,
  className,
  ...props
}: StatusBadgeProps) {
  return (
    <span
      data-slot="status-badge"
      data-variant={variant}
      data-live={live || undefined}
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full py-0.5 pr-2.5 pl-2 text-[12px] leading-[18px] font-medium tabular-nums ring-1 ring-inset",
        variants[variant],
        className,
      )}
      {...props}
    >
      {live ? (
        <style href="overtrue-status-badge" precedence="default">
          {styles}
        </style>
      ) : null}
      <span
        aria-hidden="true"
        data-slot="status-badge-dot"
        className="relative flex size-1.5 shrink-0"
      >
        {live ? (
          <span
            className={cn(
              "absolute inset-0 rounded-full motion-safe:animate-[status-badge-pulse_2s_cubic-bezier(0.22,1,0.36,1)_infinite] motion-reduce:hidden",
              dots[variant],
            )}
          />
        ) : null}
        <span className={cn("relative size-1.5 rounded-full", dots[variant])} />
      </span>
      {children}
    </span>
  );
}
