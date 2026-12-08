import * as React from "react"
import { cn } from "@/lib/utils"

function ToastProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

type ToastItem = { id: string; title: string; description?: string }

const ToastContext = React.createContext<{ toasts: ToastItem[]; push: (t: Omit<ToastItem, "id">) => void }>({
  toasts: [],
  push: () => {},
})

function useToast() {
  return React.useContext(ToastContext)
}

function ToastViewport() {
  const { toasts } = useToast()
  if (!toasts.length) return null
  return (
    <div
      role="region"
      aria-live="polite"
      className="fixed right-4 bottom-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto rounded-xl border bg-popover px-4 py-3 text-popover-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.02),0_4px_8px_-2px_rgb(0_0_0/0.06),0_16px_32px_-8px_rgb(0_0_0/0.14)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.05),0_16px_40px_-8px_rgb(0_0_0/0.6)]",
          )}
        >
          <div className="text-[13px] leading-5 font-medium">{t.title}</div>
          {t.description ? (
            <div className="mt-0.5 text-[13px] leading-5 text-muted-foreground">{t.description}</div>
          ) : null}
        </div>
      ))}
    </div>
  )
}

function ToastProviderBridge({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([])
  const push = React.useCallback((t: Omit<ToastItem, "id">) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((prev) => [...prev, { ...t, id }])
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 3500)
  }, [])
  return (
    <ToastContext.Provider value={{ toasts, push }}>
      {children}
      <ToastViewport />
    </ToastContext.Provider>
  )
}

export { ToastProvider, ToastProviderBridge, useToast, ToastViewport }
export type { ToastItem }
