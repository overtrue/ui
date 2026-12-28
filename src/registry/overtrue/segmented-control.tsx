"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface SegmentedControlOption {
  value: string;
  label?: React.ReactNode;
  /** A 14–16px icon shown before the label. */
  icon?: React.ReactNode;
  disabled?: boolean;
  /** Required when the option has no text label. */
  "aria-label"?: string;
}

export interface SegmentedControlProps extends Omit<
  React.ComponentProps<"div">,
  "onChange" | "defaultValue"
> {
  options: SegmentedControlOption[];
  /** The selected value. Pass it with onValueChange to control the control. */
  value?: string;
  /** The initial value when uncontrolled. Defaults to the first enabled option. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: "sm" | "md";
  /** Stretch to the container and share the width equally between items. */
  fullWidth?: boolean;
  /** Renders a hidden input so the value submits with a form. */
  name?: string;
  disabled?: boolean;
}

const track = {
  sm: "rounded-[10px] p-0.5",
  md: "rounded-xl p-1",
};
const item = {
  sm: "h-6 gap-1 rounded-[7px] px-2.5 text-[12px] [&_svg]:size-3.5",
  md: "h-7 gap-1.5 rounded-lg px-3 text-[13px] [&_svg]:size-4",
};
const chip = {
  sm: "top-0.5 bottom-0.5 rounded-[7px]",
  md: "top-1 bottom-1 rounded-lg",
};

/** A single choice from two to five short options, with a sliding raised indicator. */
function SegmentedControl({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  size = "md",
  fullWidth = false,
  name,
  disabled = false,
  className,
  ref,
  ...props
}: SegmentedControlProps) {
  const firstEnabled = options.find((option) => !option.disabled)?.value;
  const [uncontrolled, setUncontrolled] = React.useState(
    defaultValue ?? firstEnabled ?? "",
  );
  const value = valueProp ?? uncontrolled;
  const itemRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const listRef = React.useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = React.useState<{
    left: number;
    width: number;
  } | null>(null);
  // Skip the slide on the first measurement so the chip does not fly in from 0.
  const [animate, setAnimate] = React.useState(false);

  const select = (next: string) => {
    if (next === value) return;
    if (valueProp === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };

  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const node = itemRefs.current.get(value);
      // A focused option can be partly visible. Keep its ring in the track
      // without scrolling the page on mount or when the host resizes.
      if (node && list.scrollWidth > list.clientWidth) {
        const left = node.offsetLeft - list.scrollLeft;
        const right = left + node.offsetWidth;
        if (left < 2) list.scrollLeft += left - 2;
        else if (right > list.clientWidth - 2)
          list.scrollLeft += right - list.clientWidth + 2;
      }
      setIndicator(
        node ? { left: node.offsetLeft, width: node.offsetWidth } : null,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    itemRefs.current.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [value, options, size, fullWidth]);

  React.useEffect(() => {
    if (!indicator || animate) return;
    const frame = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(frame);
  }, [indicator, animate]);

  const enabled = options.filter((option) => !(disabled || option.disabled));
  // Roving tabindex: the selected item, or the first enabled one when nothing is selected.
  const tabStop = enabled.some((option) => option.value === value)
    ? value
    : enabled[0]?.value;

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const index = enabled.findIndex(
      (option) => option.value === event.currentTarget.dataset.value,
    );
    if (index < 0) return;
    let next = index;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        next = (index + 1) % enabled.length;
        break;
      case "ArrowLeft":
      case "ArrowUp":
        next = (index - 1 + enabled.length) % enabled.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = enabled.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const target = enabled[next].value;
    select(target);
    itemRefs.current.get(target)?.focus();
  };

  return (
    <div
      data-slot="segmented-control"
      data-size={size}
      role="radiogroup"
      aria-disabled={disabled || undefined}
      ref={(node) => {
        listRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      className={cn(
        "relative isolate max-w-full items-center bg-muted",
        fullWidth ? "flex w-full" : "inline-flex w-fit overflow-x-auto [scrollbar-width:thin]",
        track[size],
        disabled && "opacity-60",
        className,
      )}
      {...props}
    >
      {indicator && (
        <span
          aria-hidden="true"
          data-slot="segmented-control-indicator"
          className={cn(
            "pointer-events-none absolute left-0 -z-10 bg-card shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_0.5px_rgb(0_0_0/0.04)] dark:bg-white/10 dark:shadow-none",
            chip[size],
            animate &&
              "transition-[transform,width] duration-200 ease-out motion-reduce:transition-none",
          )}
          style={{
            width: indicator.width,
            transform: `translateX(${indicator.left}px)`,
          }}
        />
      )}
      {options.map((option) => {
        const checked = option.value === value;
        const isDisabled = disabled || option.disabled;
        return (
          <button
            key={option.value}
            ref={(node) => {
              if (node) itemRefs.current.set(option.value, node);
              else itemRefs.current.delete(option.value);
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={option["aria-label"]}
            data-slot="segmented-control-item"
            data-value={option.value}
            data-state={checked ? "on" : "off"}
            disabled={isDisabled}
            tabIndex={option.value === tabStop ? 0 : -1}
            onClick={() => select(option.value)}
            onKeyDown={onKeyDown}
            className={cn(
              "inline-flex min-w-0 items-center justify-center font-medium whitespace-nowrap outline-none select-none",
              "transition-colors duration-150 ease-out motion-reduce:transition-none",
              "focus-visible:ring-2 focus-visible:ring-ring/40",
              "disabled:cursor-not-allowed disabled:opacity-50",
              "[&_svg]:shrink-0",
              item[size],
              fullWidth ? "flex-1" : "shrink-0",
              checked
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground disabled:hover:text-muted-foreground",
              // Before the first measurement, paint the chip on the item itself.
              checked &&
                !indicator &&
                "bg-card shadow-[0_1px_2px_rgb(0_0_0/0.08)] dark:bg-white/10",
            )}
          >
            {option.icon}
            {option.label != null && (
              <span className="truncate">{option.label}</span>
            )}
          </button>
        );
      })}
      {name && <input type="hidden" name={name} value={value} />}
    </div>
  );
}

export { SegmentedControl };
