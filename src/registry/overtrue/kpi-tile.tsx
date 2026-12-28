"use client";

import * as React from "react";
import {
  IconArrowDownRight as ArrowDownRight,
  IconArrowUpRight as ArrowUpRight,
  IconArrowRight as ArrowRight,
} from "@tabler/icons-react";

import { cn } from "@/lib/utils";

export type KpiTileTone =
  "blue" | "amber" | "teal" | "lime" | "violet" | "rose";

export type KpiTileSentiment = "positive" | "negative" | "neutral";

/** Top and bottom stops of each icon tile gradient, in OKLCH so they stay vivid in both schemes. */
const TONES: Record<KpiTileTone, [string, string]> = {
  blue: ["oklch(0.74 0.14 248)", "oklch(0.58 0.2 260)"],
  amber: ["oklch(0.86 0.15 88)", "oklch(0.75 0.17 65)"],
  teal: ["oklch(0.8 0.12 195)", "oklch(0.64 0.13 210)"],
  lime: ["oklch(0.88 0.18 128)", "oklch(0.72 0.19 140)"],
  violet: ["oklch(0.74 0.15 295)", "oklch(0.56 0.22 290)"],
  rose: ["oklch(0.76 0.15 12)", "oklch(0.6 0.21 15)"],
};

const SENTIMENT_CLASS: Record<KpiTileSentiment, string> = {
  positive: "text-success",
  negative: "text-destructive",
  neutral: "text-warning",
};

export interface KpiTileProps extends Omit<
  React.ComponentProps<"div">,
  "children" | "onClick"
> {
  label: React.ReactNode;
  value: React.ReactNode;
  /** A 14–16px icon, drawn in white on the gradient tile. */
  icon?: React.ReactNode;
  /** Gradient of the icon tile. Defaults to blue. */
  tone?: KpiTileTone;
  /** Change as a fraction, e.g. 0.082 for +8.2%. Formatted with a sign and an arrow. */
  change?: number;
  /** A preformatted delta. Replaces the formatted `change`. */
  delta?: React.ReactNode;
  /** Treat a rise as bad and a fall as good, e.g. for expenses or churn. */
  invert?: boolean;
  /** Override the color of the delta. Neutral reads as amber. */
  sentiment?: KpiTileSentiment;
  /** Muted text beside the delta. */
  note?: React.ReactNode;
  /** Makes the whole tile a link. */
  href?: string;
  /** Makes the whole tile a button. Ignored when `href` is set. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

function formatChange(change: number) {
  const pct = Math.abs(change * 100);
  const digits = pct >= 100 ? 0 : 1;
  const sign = change > 0 ? "+" : change < 0 ? "−" : "";
  return `${sign}${pct.toFixed(digits)}%`;
}

function KpiTile({
  label,
  value,
  icon,
  tone = "blue",
  change,
  delta,
  invert = false,
  sentiment,
  note,
  href,
  onClick,
  className,
  ...props
}: KpiTileProps) {
  const hasChange = typeof change === "number" && Number.isFinite(change);
  const direction = hasChange ? Math.sign(change) : 0;
  const resolved: KpiTileSentiment =
    sentiment ??
    (direction === 0
      ? "neutral"
      : direction > 0 !== invert
        ? "positive"
        : "negative");
  const Arrow =
    direction > 0 ? ArrowUpRight : direction < 0 ? ArrowDownRight : ArrowRight;
  const [from, to] = TONES[tone] ?? TONES.blue;
  const interactive = Boolean(href || onClick);
  const showFooter = hasChange || delta != null || note != null;

  return (
    <div
      data-slot="kpi-tile"
      data-interactive={interactive || undefined}
      className={cn(
        "group/kpi @container/tile relative flex min-w-0 flex-col rounded-2xl border bg-muted/40 p-1 text-card-foreground transition-colors duration-200 dark:bg-white/[0.02]",
        interactive &&
          "has-[[data-slot=kpi-tile-hit]:hover]:bg-muted/70 has-[[data-slot=kpi-tile-hit]:focus-visible]:ring-2 has-[[data-slot=kpi-tile-hit]:focus-visible]:ring-ring dark:has-[[data-slot=kpi-tile-hit]:hover]:bg-white/[0.04]",
        className,
      )}
      {...props}
    >
      <div
        data-slot="kpi-tile-panel"
        className="flex min-w-0 items-start gap-3 rounded-xl border bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)] @max-[14rem]/tile:grid @max-[14rem]/tile:grid-cols-[auto_1fr] @max-[14rem]/tile:items-center @max-[14rem]/tile:gap-2 @max-[14rem]/tile:p-2.5"
      >
        {icon ? (
          <span
            data-slot="kpi-tile-icon"
            aria-hidden="true"
            className="relative grid size-7 shrink-0 place-items-center rounded-[8px] @max-[14rem]/tile:size-5 @max-[14rem]/tile:rounded-md @max-[14rem]/tile:[&_svg]:size-3 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.4),inset_0_0_0_1px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.12)] [&_svg]:size-4 [&_svg]:drop-shadow-[0_1px_0_rgb(0_0_0/0.12)]"
            style={{
              backgroundImage: `linear-gradient(180deg, ${from}, ${to})`,
            }}
          >
            {icon}
          </span>
        ) : null}
        <div className="flex min-w-0 flex-1 flex-col gap-1 @max-[14rem]/tile:contents">
          <div
            data-slot="kpi-tile-label"
            className="flex min-h-7 items-center text-[13px] leading-5 text-muted-foreground [overflow-wrap:anywhere] @max-[14rem]/tile:col-end-3 @max-[14rem]/tile:min-h-8 @max-[14rem]/tile:text-xs @max-[14rem]/tile:leading-4"
          >
            {label}
          </div>
          <div
            data-slot="kpi-tile-value"
            className="text-2xl leading-7 font-medium tracking-tight tabular-nums [overflow-wrap:anywhere] @max-[14rem]/tile:col-span-full @max-[14rem]/tile:text-xl"
          >
            {value}
          </div>
        </div>
      </div>
      {showFooter ? (
        <div
          data-slot="kpi-tile-footer"
          className="flex min-w-0 items-center gap-2 py-2.5 pr-3 pl-[17px] text-[12px] leading-4 @max-[14rem]/tile:flex-col @max-[14rem]/tile:items-start @max-[14rem]/tile:gap-0.5 @max-[14rem]/tile:px-2.5 @max-[14rem]/tile:py-2"
        >
          {hasChange || delta != null ? (
            <span
              data-slot="kpi-tile-delta"
              data-sentiment={resolved}
              className={cn(
                "inline-flex shrink-0 items-center gap-0.5 font-medium tabular-nums",
                SENTIMENT_CLASS[resolved],
              )}
            >
              {hasChange ? (
                <Arrow aria-hidden="true" size={14} stroke={2} />
              ) : null}
              {delta ?? formatChange(change as number)}
            </span>
          ) : null}
          {note != null ? (
            <span
              data-slot="kpi-tile-note"
              className="min-w-0 text-muted-foreground [overflow-wrap:anywhere]"
            >
              {note}
            </span>
          ) : null}
        </div>
      ) : null}
      {href ? (
        <a
          data-slot="kpi-tile-hit"
          href={href}
          className="absolute inset-0 rounded-2xl outline-none"
        >
          <span className="sr-only">{label}</span>
        </a>
      ) : onClick ? (
        <button
          type="button"
          data-slot="kpi-tile-hit"
          onClick={onClick}
          className="absolute inset-0 cursor-pointer rounded-2xl outline-none"
        >
          <span className="sr-only">{label}</span>
        </button>
      ) : null}
    </div>
  );
}

export interface KpiTileGroupProps extends React.ComponentProps<"div"> {
  /** Columns on a wide container. Tiles stack on narrow ones and pair up in between. Defaults to 4. */
  columns?: 2 | 3 | 4;
}

/** Lays tiles out one, two, then four across as its own width grows. */
const groupColumns = {
  2: "@[21rem]:grid-cols-2",
  3: "@[21rem]:grid-cols-2 @3xl:grid-cols-3",
  4: "@[21rem]:grid-cols-2 @4xl:grid-cols-4",
} as const;

function KpiTileGroup({
  className,
  children,
  columns = 4,
  ...props
}: KpiTileGroupProps) {
  return (
    <div
      data-slot="kpi-tile-group"
      className={cn("@container", className)}
      {...props}
    >
      <div className={cn("grid grid-cols-1 gap-3", groupColumns[columns])}>
        {children}
      </div>
    </div>
  );
}

export { KpiTile, KpiTileGroup };
