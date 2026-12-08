"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface CategoryTicksItem {
  id: string;
  label: string;
  value: number;
  /** Any CSS color. Defaults to the chart palette in order; an item with id "other" defaults to neutral. */
  color?: string;
}

export interface CategoryTicksProps extends Omit<
  React.ComponentProps<"div">,
  "title" | "children"
> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** The headline figure, preformatted. */
  total: React.ReactNode;
  /** Caption at the right of the total, e.g. "Total spending". */
  totalLabel?: React.ReactNode;
  items: CategoryTicksItem[];
  /** Number of ticks in the strip. Defaults to 48. */
  ticks?: number;
  /** Control at the top right, e.g. a menu button. */
  action?: React.ReactNode;
  /** Content under the list, e.g. a full-width link. */
  footer?: React.ReactNode;
  /** Formats an item's value. When set, hovering an item shows it in place of the total. */
  valueFormatter?: (value: number) => string;
  /** Formats an item's share (0–1). Defaults to a whole percentage. */
  percentFormatter?: (share: number) => string;
}

const PALETTE = [
  "var(--color-chart-1)",
  "var(--color-chart-4)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-5)",
];
const NEUTRAL =
  "color-mix(in oklab, var(--color-muted-foreground) 32%, transparent)";

const defaultPercent = (share: number) =>
  `${share > 0 && share < 0.01 ? "<1" : Math.round(share * 100)}%`;

/** Splits `count` ticks across shares by largest remainder, so they always add up. */
function allocate(shares: number[], count: number) {
  const exact = shares.map((s) => s * count);
  const result = exact.map(Math.floor);
  let left = count - result.reduce((a, b) => a + b, 0);
  exact
    .map((v, i) => ({ i, r: v - Math.floor(v) }))
    .sort((a, b) => b.r - a.r)
    .forEach(({ i }) => {
      if (left > 0 && shares[i] > 0) {
        result[i] += 1;
        left -= 1;
      }
    });
  return result;
}

function CategoryTicks({
  title,
  description,
  total,
  totalLabel,
  items,
  ticks = 48,
  action,
  footer,
  valueFormatter,
  percentFormatter = defaultPercent,
  className,
  ...props
}: CategoryTicksProps) {
  const [hovered, setHovered] = React.useState<string | null>(null);
  const valid = items.filter(
    (item) => Number.isFinite(item.value) && item.value > 0,
  );
  const sum = valid.reduce((a, item) => a + item.value, 0);
  let paletteIndex = 0;
  const resolved = items.map((item) => {
    const share = sum && item.value > 0 ? item.value / sum : 0;
    const color =
      item.color ??
      (item.id.toLowerCase() === "other"
        ? NEUTRAL
        : PALETTE[paletteIndex++ % PALETTE.length]);
    return { ...item, share, color };
  });
  const count = Math.max(1, Math.round(ticks));
  const counts = allocate(
    resolved.map((r) => r.share),
    count,
  );
  const strip = resolved.flatMap((r, i) =>
    Array.from({ length: counts[i] }, () => r),
  );
  const active = resolved.find((r) => r.id === hovered) ?? null;

  const bind = (id: string) => ({
    onPointerEnter: () => setHovered(id),
    onPointerLeave: () => setHovered((h) => (h === id ? null : h)),
    onFocus: () => setHovered(id),
    onBlur: () => setHovered((h) => (h === id ? null : h)),
  });

  return (
    <div
      data-slot="category-ticks"
      className={cn(
        "flex min-w-0 flex-col rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]",
        className,
      )}
      {...props}
    >
      <div
        data-slot="category-ticks-header"
        className="flex items-start justify-between gap-3 px-5 pt-5"
      >
        <div className="min-w-0">
          <h3 className="text-[15px] leading-6 font-medium">{title}</h3>
          {description ? (
            <p className="text-[13px] leading-5 text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {action ? (
          <div className="-mt-1 -mr-1.5 flex shrink-0 items-center">
            {action}
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 px-5 pt-5">
        <div
          data-slot="category-ticks-total"
          className="flex min-w-0 items-baseline justify-between gap-3"
          aria-live="polite"
        >
          <span className="truncate text-2xl leading-8 font-medium tracking-tight tabular-nums">
            {active && valueFormatter ? valueFormatter(active.value) : total}
          </span>
          <span className="shrink-0 truncate text-[12px] text-muted-foreground">
            {active
              ? `${active.label} · ${percentFormatter(active.share)}`
              : totalLabel}
          </span>
        </div>

        <div
          data-slot="category-ticks-strip"
          role="img"
          aria-label={resolved
            .map((r) => `${r.label} ${percentFormatter(r.share)}`)
            .join(", ")}
          className="flex h-8 gap-[2px]"
        >
          {strip.map((r, i) => (
            <span
              key={i}
              data-slot="category-ticks-tick"
              className={cn(
                "h-full min-w-px flex-1 rounded-full transition-[opacity,scale] duration-200 ease-out starting:scale-y-0 motion-reduce:transition-none",
                active && active.id !== r.id && "opacity-25",
              )}
              style={{
                background: r.color,
                transitionDelay: active ? undefined : `${i * 8}ms`,
              }}
              onPointerEnter={() => setHovered(r.id)}
              onPointerLeave={() => setHovered(null)}
            />
          ))}
        </div>

        <ul
          data-slot="category-ticks-legend"
          className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] leading-4 text-muted-foreground"
        >
          {resolved.map((r) => (
            <li
              key={r.id}
              className={cn(
                "inline-flex items-center gap-1.5 transition-opacity duration-150",
                active && active.id !== r.id && "opacity-50",
              )}
              {...bind(r.id)}
            >
              <span
                aria-hidden="true"
                className="size-2 rounded-[2px]"
                style={{ background: r.color }}
              />
              {r.label}
            </li>
          ))}
        </ul>
      </div>

      <ul
        data-slot="category-ticks-list"
        className="mt-3 flex flex-col px-3 pb-3"
      >
        {resolved.map((r) => (
          <li
            key={r.id}
            tabIndex={0}
            data-slot="category-ticks-row"
            data-active={active?.id === r.id || undefined}
            aria-label={`${r.label}, ${percentFormatter(r.share)}${valueFormatter ? `, ${valueFormatter(r.value)}` : ""}`}
            className="flex h-8 items-center justify-between gap-3 rounded-lg px-2 text-[13px] outline-none transition-colors duration-150 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring data-[active=true]:bg-muted/60 dark:hover:bg-white/[0.04] dark:data-[active=true]:bg-white/[0.04]"
            {...bind(r.id)}
          >
            <span className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  "h-3 w-[3px] shrink-0 rounded-full opacity-0 transition-opacity duration-150",
                  active?.id === r.id && "opacity-100",
                )}
                style={{ background: r.color }}
              />
              <span className="-ml-[11px] truncate text-foreground/80 transition-[margin] duration-150 [[data-active]_&]:ml-0">
                {r.label}
              </span>
            </span>
            <span className="shrink-0 font-medium tabular-nums">
              {percentFormatter(r.share)}
            </span>
          </li>
        ))}
      </ul>

      {footer ? (
        <div data-slot="category-ticks-footer" className="px-5 pt-1 pb-5">
          {footer}
        </div>
      ) : null}
    </div>
  );
}

export { CategoryTicks };
