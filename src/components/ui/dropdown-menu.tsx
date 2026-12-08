import * as React from "react"
import * as DropdownPrimitive from "@radix-ui/react-dropdown-menu"
import { IconCheck } from "@tabler/icons-react"
import { cn } from "@/lib/utils"

type DropdownContextValue = {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
}

const DropdownContext = React.createContext<DropdownContextValue | null>(null)

function useDropdown() {
  const ctx = React.useContext(DropdownContext)
  if (!ctx) throw new Error("DropdownMenu components must be used within <DropdownMenu>")
  return ctx
}

function DropdownMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  return (
    <DropdownContext.Provider value={{ open, setOpen }}>
      <DropdownPrimitive.Root open={open} onOpenChange={setOpen}>
        <div className="relative inline-block text-left">{children}</div>
      </DropdownPrimitive.Root>
    </DropdownContext.Provider>
  )
}

const DropdownMenuTrigger = DropdownPrimitive.Trigger

function DropdownMenuContent({ className, align = "end", sideOffset = 6, ...props }: React.ComponentPropsWithoutRef<typeof DropdownPrimitive.Content>) {
  return (
    <DropdownPrimitive.Portal>
      <DropdownPrimitive.Content
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        className={cn("z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] max-w-[calc(100vw-1rem)] min-w-[11rem] overflow-y-auto rounded-xl border border-border bg-popover p-1 text-[13px] text-popover-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.02),0_4px_8px_-2px_rgb(0_0_0/0.06),0_16px_32px_-8px_rgb(0_0_0/0.12)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.04),0_16px_40px_-8px_rgb(0_0_0/0.6)]", className)}
        {...props}
      />
    </DropdownPrimitive.Portal>
  )
}

function DropdownMenuItem({ className, inset, variant = "default", ...props }: React.ComponentPropsWithoutRef<typeof DropdownPrimitive.Item> & { inset?: boolean; variant?: "default" | "destructive" }) {
  return (
    <DropdownPrimitive.Item
      className={cn("relative flex w-full cursor-pointer select-none items-center gap-2 rounded-[calc(var(--radius)*0.85)] px-2 py-1.5 text-[13px] leading-5 outline-none transition-colors duration-100 focus:bg-muted focus:text-foreground dark:focus:bg-white/[0.07] data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground focus:[&_svg]:text-foreground", inset && "pl-8", variant === "destructive" && "text-destructive focus:bg-destructive/10 focus:text-destructive dark:focus:bg-destructive/15 [&_svg]:!text-destructive", className)}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({ className, children, checked, ...props }: React.ComponentPropsWithoutRef<typeof DropdownPrimitive.CheckboxItem>) {
  return (
    <DropdownPrimitive.CheckboxItem checked={checked} className={cn("relative flex cursor-pointer items-center gap-2 rounded-[calc(var(--radius)*0.85)] py-1.5 pl-8 pr-2 text-[13px] leading-5 outline-none transition-colors duration-100 focus:bg-muted focus:text-foreground dark:focus:bg-white/[0.07] data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className)} {...props}>
      <span className="absolute left-2 flex size-4 items-center justify-center"><DropdownPrimitive.ItemIndicator><IconCheck className="size-3.5" stroke={2.25} /></DropdownPrimitive.ItemIndicator></span>
      {children}
    </DropdownPrimitive.CheckboxItem>
  )
}

function DropdownMenuLabel({ className, ...props }: React.ComponentPropsWithoutRef<typeof DropdownPrimitive.Label>) {
  return <DropdownPrimitive.Label className={cn("px-2 pt-1.5 pb-1 text-[12px] font-medium text-muted-foreground", className)} {...props} />
}

function DropdownMenuSeparator({ className, ...props }: React.ComponentPropsWithoutRef<typeof DropdownPrimitive.Separator>) {
  return <DropdownPrimitive.Separator className={cn("-mx-1 my-1 h-px bg-border/70", className)} {...props} />
}

function DropdownMenuShortcut({ children }: { children: React.ReactNode }) {
  return <span className="ml-auto pl-3 font-mono text-[11px] tracking-wide text-muted-foreground">{children}</span>
}

export { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, useDropdown }
