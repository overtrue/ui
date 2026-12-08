import * as React from "react"
import { cn } from "@/lib/utils"
import { controlBase } from "@/components/ui/input"
import "@/styles/native-select.css"

const SelectContext = React.createContext<{
  value: string
  setValue: (v: string) => void
  open: boolean
  setOpen: (v: boolean) => void
}>({ value: "", setValue: () => {}, open: false, setOpen: () => {} })

function Select({
  value: controlled,
  defaultValue = "",
  onValueChange,
  children,
}: {
  value?: string
  defaultValue?: string
  onValueChange?: (v: string) => void
  children: React.ReactNode
}) {
  const [internal, setInternal] = React.useState(defaultValue)
  const [open, setOpen] = React.useState(false)
  const value = controlled ?? internal
  const setValue = (v: string) => {
    setInternal(v)
    onValueChange?.(v)
    setOpen(false)
  }
  return (
    <SelectContext.Provider value={{ value, setValue, open, setOpen }}>
      <div className="relative">{children}</div>
    </SelectContext.Provider>
  )
}

function SelectTrigger({
  className,
  children,
  id,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { children: React.ReactNode }) {
  const { open, setOpen } = React.useContext(SelectContext)
  return (
    <button
      type="button"
      id={id}
      aria-haspopup="listbox"
      aria-expanded={open}
      onClick={() => setOpen(!open)}
      className={cn(controlBase, "h-[34px] cursor-pointer items-center justify-between py-1.5 text-left aria-expanded:border-ring/70 aria-expanded:ring-[3px] aria-expanded:ring-ring/20", className)}
      {...props}
    >
      <span className="truncate text-left">{children}</span>
      <svg aria-hidden="true" className={cn("ml-2 size-4 shrink-0 text-muted-foreground transition-transform duration-150 motion-reduce:transition-none", open && "rotate-180")} viewBox="0 0 24 24" fill="none">
        <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

function SelectValue({ placeholder }: { placeholder?: string }) {
  const { value } = React.useContext(SelectContext)
  return <span className={value ? "" : "text-muted-foreground"}>{value || placeholder}</span>
}

function SelectContent({ className, children }: { className?: string; children: React.ReactNode }) {
  const { open } = React.useContext(SelectContext)
  if (!open) return null
  return (
    <div
      className={cn(
        "absolute z-50 mt-1.5 max-h-60 w-full overflow-auto rounded-xl border border-border bg-popover p-1 text-[13px] text-popover-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.02),0_4px_8px_-2px_rgb(0_0_0/0.06),0_16px_32px_-8px_rgb(0_0_0/0.12)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.04),0_16px_40px_-8px_rgb(0_0_0/0.6)]",
        className,
      )}
    >
      {children}
    </div>
  )
}

function SelectItem({ value, children }: { value: string; children: React.ReactNode }) {
  const { value: current, setValue } = React.useContext(SelectContext)
  return (
    <button
      type="button"
      role="option"
      aria-selected={current === value}
      className={cn(
        "relative flex h-8 w-full cursor-pointer select-none items-center gap-2 rounded-[calc(var(--radius)*0.85)] px-2.5 pr-8 text-start outline-none transition-colors duration-100 hover:bg-muted focus-visible:bg-muted dark:hover:bg-white/[0.07] dark:focus-visible:bg-white/[0.07]",
        current === value && "font-medium text-foreground",
      )}
      onClick={() => setValue(value)}
    >
      {children}
      {current === value && (
        <svg aria-hidden="true" className="absolute right-2.5 size-3.5 text-foreground" viewBox="0 0 24 24" fill="none">
          <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  )
}

/** overtrue/ui native-styled select */
function FormSelect({
  className,
  children,
  defaultValue,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(controlBase, "native-select h-[34px] cursor-pointer py-1.5", className)}
      defaultValue={defaultValue}
      {...props}
    >
      {children}
    </select>
  )
}

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem, FormSelect }
