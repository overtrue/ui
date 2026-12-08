import * as React from "react"
import { cn } from "@/lib/utils"

type AvatarProps = React.HTMLAttributes<HTMLSpanElement> & {
  src?: string
  alt?: string
  fallback?: string
  size?: "xs" | "sm" | "md" | "lg" | "xl"
}

const sizeMap = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-lg",
}

const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(
  ({ className, src, alt, fallback, size = "md", ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "relative flex shrink-0 overflow-hidden rounded-full bg-muted ring-1 ring-black/[0.06] ring-inset select-none dark:ring-white/10",
          sizeMap[size],
          className,
        )}
        {...props}
      >
        {src ? (
          <img src={src} alt={alt ?? ""} className="aspect-square size-full object-cover" />
        ) : (
          <span className="flex size-full items-center justify-center rounded-full bg-muted font-medium tracking-[-0.01em] text-muted-foreground dark:bg-white/[0.08] dark:text-foreground/80">
            {fallback ?? "?"}
          </span>
        )}
      </span>
    )
  },
)
Avatar.displayName = "Avatar"

export { Avatar }
