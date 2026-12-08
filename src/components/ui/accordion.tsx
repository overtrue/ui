import * as React from "react"
import { cn } from "@/lib/utils"

const AccordionContext = React.createContext<{
  value: string[]
  toggle: (v: string) => void
  type: "single" | "multiple"
}>({ value: [], toggle: () => {}, type: "single" })

function Accordion({
  type = "single",
  defaultValue = [],
  value: controlled,
  onValueChange,
  className,
  children,
}: {
  type?: "single" | "multiple"
  defaultValue?: string[]
  value?: string[]
  onValueChange?: (v: string[]) => void
  className?: string
  children: React.ReactNode
}) {
  const [internal, setInternal] = React.useState<string[]>(defaultValue)
  const value = controlled ?? internal
  const toggle = (v: string) => {
    let next: string[]
    if (type === "single") {
      next = value.includes(v) ? [] : [v]
    } else {
      next = value.includes(v) ? value.filter((x) => x !== v) : [...value, v]
    }
    setInternal(next)
    onValueChange?.(next)
  }
  return (
    <AccordionContext.Provider value={{ value, toggle, type }}>
      <div data-slot="accordion" className={cn("overflow-hidden rounded-xl border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.03)]", className)}>{children}</div>
    </AccordionContext.Provider>
  )
}

function AccordionItem({
  value,
  className,
  children,
}: {
  value: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div data-value={value} className={cn("border-b border-border/70 last:border-b-0", className)}>
      {children}
    </div>
  )
}

function AccordionTrigger({
  value,
  className,
  children,
  inverted = false,
  icon = "chevron",
}: {
  value?: string
  className?: string
  children: React.ReactNode
  inverted?: boolean
  icon?: "chevron" | "plus"
}) {
  const itemRef = React.useRef<HTMLDivElement>(null)
  const ctx = React.useContext(AccordionContext)
  const parentValue = value ?? ""
  const open = ctx.value.includes(parentValue)
  return (
    <button
      type="button"
      data-open={open}
      aria-expanded={open}
      className={cn(
        "accordion-trigger flex w-full items-center justify-between gap-2.5 px-4 py-3 text-left text-[13.5px] leading-5 font-medium text-foreground outline-none transition-colors duration-150 hover:bg-muted/40 focus-visible:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/20 focus-visible:ring-inset dark:hover:bg-white/[0.025]",
        className,
      )}
      onClick={() => ctx.toggle(parentValue)}
    >
      {inverted ? (
        <span className="shrink-0 text-muted-foreground">
          {icon === "plus" ? (
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
              <path
                d={open ? "M5 12h14" : "M12 5v14M5 12h14"}
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg
              className={cn("size-4 transition-transform duration-200 ease-out motion-reduce:transition-none", open && "rotate-180")}
              viewBox="0 0 24 24"
              fill="none"
            >
              <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
      ) : null}
      <span className="flex-1">{children}</span>
      {!inverted ? (
        <svg
          className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-out motion-reduce:transition-none", open && "rotate-180")}
          viewBox="0 0 24 24"
          fill="none"
        >
          <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : null}
      <span ref={itemRef} className="sr-only">
        {open ? "open" : "closed"}
      </span>
    </button>
  )
}

function AccordionContent({
  value,
  className,
  children,
}: {
  value: string
  className?: string
  children: React.ReactNode
}) {
  const ctx = React.useContext(AccordionContext)
  if (!ctx.value.includes(value)) return null
  return <div className={cn("px-4 pt-0 pb-4 text-[13px] leading-[1.6] text-muted-foreground", className)}>{children}</div>
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
