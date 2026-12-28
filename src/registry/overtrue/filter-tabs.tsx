"use client";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface FilterOption<T extends string = string> {
  value: T;
  label: ReactNode;
  count?: number;
  disabled?: boolean;
}

interface IndicatorRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Filters a shared result set; these are pressed buttons, not tab panels. */
export function FilterTabs<T extends string>({
  label,
  items,
  value,
  onValueChange,
  className,
}: {
  label: string;
  items: readonly FilterOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<IndicatorRect | null>(null);
  // The first placement snaps; later changes glide.
  const [glide, setGlide] = useState(false);

  const measure = useCallback(() => {
    const row = root.current;
    const pressed = row?.querySelector<HTMLElement>(
      ':scope > [aria-pressed="true"]',
    );
    if (!row || !pressed) {
      setRect(null);
      return;
    }
    const next = {
      left: pressed.offsetLeft,
      top: pressed.offsetTop,
      width: pressed.offsetWidth,
      height: pressed.offsetHeight,
    };
    if (row.scrollWidth > row.clientWidth) {
      const left = next.left - row.scrollLeft;
      const right = left + next.width - row.clientWidth;
      if (left < 3) row.scrollLeft += left - 3;
      else if (right > -3) row.scrollLeft += right + 3;
    }
    setRect((current) =>
      current &&
      current.left === next.left &&
      current.top === next.top &&
      current.width === next.width &&
      current.height === next.height
        ? current
        : next,
    );
  }, []);

  useIsoLayoutEffect(measure, [measure, value, items]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const button of element.querySelectorAll(":scope > button"))
      observer.observe(button);
    const frame = requestAnimationFrame(() => setGlide(true));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [measure, items]);

  return (
    <div
      ref={root}
      data-slot="filter-tabs"
      data-indicator={rect ? "" : undefined}
      role="group"
      aria-label={label}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
        if (!keys.includes(event.key)) return;
        const row = event.currentTarget;
        const buttons = Array.from(
          row.querySelectorAll<HTMLButtonElement>(":scope > button:enabled"),
        );
        const index = buttons.indexOf(event.target as HTMLButtonElement);
        if (index < 0) return;
        event.preventDefault();
        const forward =
          (event.key === "ArrowRight") !==
          (getComputedStyle(row).direction === "rtl");
        const next =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? buttons.length - 1
              : (index + (forward ? 1 : -1) + buttons.length) % buttons.length;
        buttons[next].focus({ preventScroll: true });
        buttons[next].click();
      }}
      className={cn(
        "group/filters relative isolate inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-xl bg-muted/80 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--color-border)_60%,transparent)] dark:bg-white/[0.04]",
        className,
      )}
    >
      {rect ? (
        <span
          aria-hidden="true"
          data-slot="filter-tabs-indicator"
          className={cn(
            "pointer-events-none absolute top-0 left-0 -z-10 rounded-[9px] bg-card shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_color-mix(in_oklab,var(--color-border)_70%,transparent)] dark:bg-white/10 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]",
            glide &&
              "transition-[translate,width,height] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          )}
          style={{
            width: rect.width,
            height: rect.height,
            translate: `${rect.left}px ${rect.top}px`,
          }}
        />
      ) : null}
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <Button
            key={item.value}
            type="button"
            size="sm"
            variant="ghost"
            disabled={item.disabled}
            aria-pressed={selected}
            onClick={() => onValueChange(item.value)}
            className={cn(
              "h-7 pointer-coarse:min-h-9 gap-1.5 rounded-[9px] border-0 px-3 text-[13px] font-medium shadow-none transition-[color,background-color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-primary/30 motion-reduce:transition-none",
              selected
                ? "bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.08)] hover:bg-card hover:text-foreground dark:bg-white/10 dark:hover:bg-white/10 group-data-[indicator]/filters:shadow-none group-data-[indicator]/filters:bg-transparent group-data-[indicator]/filters:hover:bg-transparent dark:group-data-[indicator]/filters:bg-transparent dark:group-data-[indicator]/filters:hover:bg-transparent"
                : "text-muted-foreground hover:bg-transparent hover:text-foreground dark:hover:bg-transparent",
            )}
          >
            {item.label}
            {item.count !== undefined && (
              <span
                data-slot="filter-tabs-count"
                className={cn(
                  "-me-1 min-w-5 rounded-full px-1.5 text-center text-[11px] leading-[18px] font-medium tabular-nums transition-colors duration-150 motion-reduce:transition-none",
                  selected
                    ? "bg-foreground/[0.07] text-foreground dark:bg-white/10"
                    : "bg-foreground/[0.05] text-muted-foreground dark:bg-white/[0.06]",
                )}
              >
                {item.count}
              </span>
            )}
          </Button>
        );
      })}
    </div>
  );
}
