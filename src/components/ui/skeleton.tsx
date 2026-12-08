import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("animate-pulse rounded-lg bg-muted motion-reduce:animate-none dark:bg-white/[0.06]", className)} {...props} />
}

export { Skeleton }
