import * as React from "react"
import { IconX as X } from "@tabler/icons-react"
import { cn } from "@/lib/utils"

const DialogContext = React.createContext<{
  open: boolean
  setOpen: (v: boolean) => void
}>({ open: false, setOpen: () => {} })

function Dialog({
  open: controlled,
  onOpenChange,
  children,
}: {
  open?: boolean
  onOpenChange?: (v: boolean) => void
  children: React.ReactNode
}) {
  const [internal, setInternal] = React.useState(false)
  const open = controlled ?? internal
  const setOpen = React.useCallback(
    (v: boolean) => {
      setInternal(v)
      onOpenChange?.(v)
    },
    [onOpenChange],
  )
  return <DialogContext.Provider value={{ open, setOpen }}>{children}</DialogContext.Provider>
}

function useDialog() {
  return React.useContext(DialogContext)
}

function DialogTrigger({ children, asChild }: { children: React.ReactNode; asChild?: boolean }) {
  const { setOpen } = useDialog()
  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<{ onClick?: (event: React.MouseEvent) => void }>
    const originalOnClick = child.props.onClick
    return React.cloneElement(child, {
      onClick: (event: React.MouseEvent) => {
        originalOnClick?.(event)
        setOpen(true)
      },
    })
  }
  return (
    <button type="button" onClick={() => setOpen(true)}>
      {children}
    </button>
  )
}

function DialogContent({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const { open, setOpen } = useDialog()
  if (!open) return null
  /* className may set max-w-* — apply on the outer shell so size variants stick */
  return (
    <div className="fixed inset-0 z-50">
      <div className="fixed inset-0 bg-black/40 dark:bg-black/60" onClick={() => setOpen(false)} />
      <div
        className={cn(
          "fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto",
          className,
        )}
      >
        <div
          data-slot="dialog-content"
          role="dialog"
          aria-modal="true"
          className="relative rounded-2xl border bg-popover p-6 text-popover-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.02),0_8px_16px_-4px_rgb(0_0_0/0.08),0_32px_64px_-16px_rgb(0_0_0/0.22)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.05),0_32px_64px_-16px_rgb(0_0_0/0.7)]"
        >
          <button
            type="button"
            className="absolute top-3.5 right-3.5 grid size-8 place-items-center rounded-lg text-muted-foreground outline-none transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/20 dark:hover:bg-white/[0.07]"
            onClick={() => setOpen(false)}
          >
            <X className="size-4" stroke={1.75} />
            <span className="sr-only">Close</span>
          </button>
          {children}
        </div>
      </div>
    </div>
  )
}

function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex flex-col gap-1 pr-8 text-center sm:text-left", className)}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  )
}

function DialogTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("m-0 text-[17px] leading-6 font-medium tracking-[-0.015em] text-foreground", className)} {...props} />
}

function DialogDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-[13px] leading-5 text-muted-foreground", className)} {...props} />
}

export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  useDialog,
}
