"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface InferenceStat {
  label: React.ReactNode;
  value: React.ReactNode;
}

export interface InferenceUsage {
  id: string;
  label: string;
  /** Token count. */
  value: number;
  /** Any CSS color. Defaults to chart-1, chart-4, then a neutral. */
  color?: string;
}

export interface InferenceStatsProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** Model name. */
  model: React.ReactNode;
  /** Model mark, about 16px, drawn before the name. */
  icon?: React.ReactNode;
  /** Muted text at the top right, e.g. "Final answer". */
  caption?: React.ReactNode;
  /** Two to four headline figures, separated by hairlines. */
  stats: InferenceStat[];
  /** Token breakdown drawn as a segmented bar. */
  usage: InferenceUsage[];
  /** Short format for the legend. Defaults to 26.9k style. */
  formatValue?: (value: number) => string;
  /** Exact format shown on hover. Defaults to a grouped integer plus "tokens". */
  formatExact?: (value: number) => string;
}

const PALETTE = [
  "var(--color-chart-1)",
  "var(--color-chart-4)",
  "color-mix(in oklab, var(--color-muted-foreground) 55%, transparent)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
];

function compact(value: number) {
  const abs = Math.abs(value);
  if (abs >= 1e6) return `${+(value / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${+(value / 1e3).toFixed(1)}k`;
  return `${Math.round(value)}`;
}

const exact = (value: number) =>
  `${Math.round(value).toLocaleString("en-US")} tokens`;

function InferenceStats({
  model,
  icon,
  caption,
  stats,
  usage,
  formatValue = compact,
  formatExact = exact,
  className,
  style,
  ...props
}: InferenceStatsProps) {
  const [active, setActive] = React.useState<string | null>(null);
  const items = usage
    .filter((u) => Number.isFinite(u.value) && u.value > 0)
    .map((u, i) => ({ ...u, color: u.color ?? PALETTE[i % PALETTE.length] }));
  const total = items.reduce((a, u) => a + u.value, 0);
  const current = items.find((u) => u.id === active) ?? null;
  const bind = (id: string) => ({
    onPointerEnter: () => setActive(id),
    onPointerLeave: () => setActive((a) => (a === id ? null : a)),
    onFocus: () => setActive(id),
    onBlur: () => setActive((a) => (a === id ? null : a)),
  });

  return (
    <div
      data-slot="inference-stats"
      className={cn(
        "@container flex min-w-0 flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]",
        className,
      )}
      style={
        {
          ...style,
          "--inference-cols": Math.max(1, stats.length),
        } as React.CSSProperties
      }
      {...props}
    >
      <div
        data-slot="inference-stats-header"
        className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {icon ? (
            <span
              aria-hidden="true"
              data-slot="inference-stats-icon"
              className="grid size-5 shrink-0 place-items-center [&_svg]:size-[18px]"
            >
              {icon}
            </span>
          ) : null}
          <span className="text-[15px] leading-6 font-medium wrap-anywhere">
            {model}
          </span>
        </div>
        {caption ? (
          <span className="min-w-0 text-[13px] wrap-anywhere text-muted-foreground">
            {caption}
          </span>
        ) : null}
      </div>

      <dl
        data-slot="inference-stats-stats"
        className="grid grid-cols-2 gap-y-4 @sm:grid-cols-[repeat(var(--inference-cols),minmax(0,1fr))]"
      >
        {stats.map((stat, i) => (
          <div
            key={i}
            data-slot="inference-stats-stat"
            className={cn(
              "flex min-w-0 flex-col gap-1 border-l pl-4",
              // Two per row on narrow cards, one row otherwise; the first in each row has no rule.
              i % 2 === 0 && "border-l-0 pl-0",
              i > 0 && i % 2 === 0 && "@sm:border-l @sm:pl-4",
            )}
          >
            <dt className="truncate text-[13px] leading-5 text-muted-foreground">
              {stat.label}
            </dt>
            <dd className="truncate text-xl leading-7 font-medium tracking-tight tabular-nums">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      {items.length ? (
        <div data-slot="inference-stats-usage" className="flex flex-col gap-3">
          <div
            data-slot="inference-stats-bar"
            role="img"
            aria-label={`Token usage: ${items
              .map((u) => `${u.label} ${formatExact(u.value)}`)
              .join(", ")}`}
            className="flex h-1.5 gap-1"
          >
            {items.map((u) => (
              <span
                key={u.id}
                data-slot="inference-stats-segment"
                data-active={current?.id === u.id || undefined}
                className={cn(
                  "relative h-full min-w-1 origin-left rounded-full transition-[opacity,scale] duration-200 ease-out starting:scale-x-0 motion-reduce:transition-none",
                  current && current.id !== u.id && "opacity-30",
                  // Taller invisible hit area than the 6px bar.
                  "before:absolute before:-inset-y-2 before:inset-x-0 before:content-['']",
                )}
                style={{ flex: `${u.value} 1 0%`, background: u.color }}
                onPointerEnter={() => setActive(u.id)}
                onPointerLeave={() => setActive((a) => (a === u.id ? null : a))}
              />
            ))}
          </div>
          <ul
            data-slot="inference-stats-legend"
            className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] leading-5"
          >
            {items.map((u) => (
              <li
                key={u.id}
                tabIndex={0}
                aria-label={`${u.label}, ${formatExact(u.value)}`}
                className={cn(
                  "-mx-1 inline-flex items-center gap-1.5 rounded-md px-1 outline-none transition-opacity duration-150 focus-visible:ring-2 focus-visible:ring-ring",
                  current && current.id !== u.id && "opacity-50",
                )}
                {...bind(u.id)}
              >
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-[3px]"
                  style={{ background: u.color }}
                />
                <span className="text-muted-foreground">{u.label}</span>
                <span className="tabular-nums">
                  {current?.id === u.id
                    ? `${formatExact(u.value)} · ${Math.round((u.value / total) * 100)}%`
                    : formatValue(u.value)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export { InferenceStats };
