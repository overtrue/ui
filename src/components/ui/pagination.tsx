import * as React from "react"
import { cn } from "@/lib/utils"
import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
} from "@tabler/icons-react"

export interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
  page?: number
  pageCount?: number
  onPageChange?: (p: number) => void
  showEdges?: boolean
  siblings?: number
}

function pageItems(page: number, pageCount: number, siblings: number) {
  const items: (number | "…")[] = []
  const start = Math.max(1, page - siblings)
  const end = Math.min(pageCount, page + siblings)
  if (start > 1) {
    items.push(1)
    if (start > 2) items.push("…")
  }
  for (let i = start; i <= end; i++) items.push(i)
  if (end < pageCount) {
    if (end < pageCount - 1) items.push("…")
    items.push(pageCount)
  }
  return items
}

/** overtrue/ui .pagination — square-ish page links, active = primary fill */
function Pagination({
  page = 1,
  pageCount = 1,
  onPageChange,
  showEdges = true,
  siblings = 1,
  className,
  ...props
}: PaginationProps) {
  const items = pageItems(page, pageCount, siblings)
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      className={cn("flex items-center gap-1", className)}
      {...props}
    >
      <ul className="flex flex-row items-center gap-1">
        {showEdges ? (
          <li>
            <button
              type="button"
              aria-label="First page"
              disabled={page <= 1}
              onClick={() => onPageChange?.(1)}
              className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-transparent px-1.5 text-muted-foreground outline-none transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:pointer-events-none disabled:opacity-40 dark:hover:bg-white/[0.07]"
            >
              <IconChevronsLeft className="size-4" stroke={1.75} />
            </button>
          </li>
        ) : null}
        <li>
          <button
            type="button"
            aria-label="Previous page"
            disabled={page <= 1}
            onClick={() => onPageChange?.(Math.max(1, page - 1))}
            className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-transparent px-1.5 text-muted-foreground outline-none transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:pointer-events-none disabled:opacity-40 dark:hover:bg-white/[0.07]"
          >
            <IconChevronLeft className="size-4" stroke={1.75} />
          </button>
        </li>
        {items.map((item, idx) =>
          item === "…" ? (
            <li key={`e-${idx}`} className="px-1 text-[13px] text-muted-foreground">
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                aria-current={item === page ? "page" : undefined}
                onClick={() => onPageChange?.(item)}
                className={cn(
                  "inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-[13px] font-medium tabular-nums outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/20",
                  item === page
                    ? "border-border bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06)] dark:bg-white/[0.08] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]"
                    : "border-transparent bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground dark:hover:bg-white/[0.07]",
                )}
              >
                {item}
              </button>
            </li>
          ),
        )}
        <li>
          <button
            type="button"
            aria-label="Next page"
            disabled={page >= pageCount}
            onClick={() => onPageChange?.(Math.min(pageCount, page + 1))}
            className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-transparent px-1.5 text-muted-foreground outline-none transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:pointer-events-none disabled:opacity-40 dark:hover:bg-white/[0.07]"
          >
            <IconChevronRight className="size-4" stroke={1.75} />
          </button>
        </li>
        {showEdges ? (
          <li>
            <button
              type="button"
              aria-label="Last page"
              disabled={page >= pageCount}
              onClick={() => onPageChange?.(pageCount)}
              className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-transparent px-1.5 text-muted-foreground outline-none transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:pointer-events-none disabled:opacity-40 dark:hover:bg-white/[0.07]"
            >
              <IconChevronsRight className="size-4" stroke={1.75} />
            </button>
          </li>
        ) : null}
      </ul>
    </nav>
  )
}

export { Pagination }
