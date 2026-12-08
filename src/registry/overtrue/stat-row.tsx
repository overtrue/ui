"use client";

import * as React from "react";
import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconMinus,
} from "@tabler/icons-react";

import { cn } from "@/lib/utils";

export interface StatRowItem {
  label: React.ReactNode;
  value: React.ReactNode;
  /** A unit set quieter than the digits, such as "ms" or "tok/s". */
  unit?: React.ReactNode;
  /** A change, such as "+12%" or "−40 ms". */
  delta?: React.ReactNode;
  trend?: "up" | "down" | "neutral";
  /** A decrease is good for latency or cost: pass "down". Defaults to "up". */
  positiveTrend?: "up" | "down";
  /** One short line of context under the value. */
  hint?: React.ReactNode;
}

export interface StatRowProps extends React.ComponentProps<"div"> {
  /** Two to five stats. */
  items: StatRowItem[];
  size?: "sm" | "md";
}

// Same tones as StatCard and DeltaBadge, so a change reads the same everywhere.
const toneText = {
  positive: "text-emerald-700 dark:text-emerald-400",
  negative: "text-rose-700 dark:text-rose-400",
  neutral: "text-muted-foreground",
};
const tonePill = {
  positive: "bg-emerald-500/10 dark:bg-emerald-400/10",
  negative: "bg-rose-500/10 dark:bg-rose-400/10",
  neutral: "bg-muted",
};

// Below the breakpoint the stats wrap two per row; at it they share one row.
// Class strings are literal so Tailwind can see them.
const layouts = {
  3: {
    grid: "@sm:grid-cols-3",
    rule: "@sm:border-l @sm:pl-(--stat-gutter)",
    flat: "@sm:border-t-0 @sm:pt-0 @sm:pb-0",
    span: "@sm:col-span-1",
  },
  4: {
    grid: "@md:grid-cols-4",
    rule: "@md:border-l @md:pl-(--stat-gutter)",
    flat: "@md:border-t-0 @md:pt-0 @md:pb-0",
    span: "@md:col-span-1",
  },
  5: {
    grid: "@xl:grid-cols-5",
    rule: "@xl:border-l @xl:pl-(--stat-gutter)",
    flat: "@xl:border-t-0 @xl:pt-0 @xl:pb-0",
    span: "@xl:col-span-1",
  },
} as const;

/** A row of two to five stats divided by hairlines; wraps two by two in narrow containers. */
function StatRow({ items, size = "md", className, ...props }: StatRowProps) {
  const count = Math.min(Math.max(items.length, 2), 5);
  const layout = count >= 3 ? layouts[count as 3 | 4 | 5] : null;
  const lastRowStart = items.length - (items.length % 2 || 2);
  return (
    <div
      data-slot="stat-row"
      data-size={size}
      className={cn("@container min-w-0", className)}
      {...props}
    >
      <dl
        className={cn(
          "m-0 grid grid-cols-2",
          size === "sm"
            ? "[--stat-gutter:0.875rem]"
            : "[--stat-gutter:1rem] @lg:[--stat-gutter:1.25rem]",
          layout?.grid,
        )}
      >
        {items.map((item, index) => {
          const trend = item.trend ?? "neutral";
          const tone =
            trend === "neutral"
              ? "neutral"
              : trend === (item.positiveTrend ?? "up")
                ? "positive"
                : "negative";
          const Icon =
            trend === "up"
              ? IconArrowUpRight
              : trend === "down"
                ? IconArrowDownRight
                : IconMinus;
          return (
            <div
              key={index}
              data-slot="stat-row-item"
              className={cn(
                "min-w-0 border-border pr-3",
                // Two-up: a rule before the second column, and above every row after the first.
                index % 2 === 1 && "border-l pl-(--stat-gutter)",
                index >= 2 && "border-t pt-3.5",
                index < lastRowStart && "pb-3.5",
                // A lone stat on the last two-up row takes the full width.
                index === items.length - 1 &&
                  index % 2 === 0 &&
                  index > 0 && ["col-span-2", layout?.span],
                layout && index > 0 && index % 2 === 0 && layout.rule,
                layout?.flat,
              )}
            >
              <dt
                data-slot="stat-row-label"
                className={cn(
                  "truncate text-muted-foreground",
                  size === "sm" ? "text-[12px] leading-4" : "text-[12.5px] leading-5",
                )}
              >
                {item.label}
              </dt>
              <dd
                data-slot="stat-row-value"
                className={cn(
                  "m-0 truncate font-medium tracking-tight text-foreground tabular-nums",
                  size === "sm"
                    ? "mt-1 text-[17px] leading-6"
                    : "mt-1.5 text-[20px] leading-7 @lg:text-[22px]",
                )}
              >
                {item.value}
                {item.unit != null && (
                  <span className="ml-1 text-[0.7em] font-normal tracking-normal text-muted-foreground">
                    {item.unit}
                  </span>
                )}
              </dd>
              {(item.delta != null || item.hint != null) && (
                <dd className="m-0 mt-1.5 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-[12px] leading-4">
                  {item.delta != null && (
                    <span
                      data-slot="stat-row-delta"
                      data-tone={tone}
                      className={cn(
                        "inline-flex h-5 items-center gap-0.5 rounded-full pr-1.5 pl-1 font-medium tabular-nums",
                        toneText[tone],
                        tonePill[tone],
                      )}
                    >
                      <Icon className="size-3 shrink-0" aria-hidden="true" stroke={2.5} />
                      <span className="sr-only">
                        {trend === "up"
                          ? "Increase"
                          : trend === "down"
                            ? "Decrease"
                            : "No change"}
                        {tone !== "neutral" ? ` (${tone})` : ""}:{" "}
                      </span>
                      {item.delta}
                    </span>
                  )}
                  {item.hint != null && (
                    <span className="truncate text-muted-foreground">
                      {item.hint}
                    </span>
                  )}
                </dd>
              )}
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export { StatRow };
