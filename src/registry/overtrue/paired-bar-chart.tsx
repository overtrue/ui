"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface PairedBarSeries {
  key: string;
  label: string;
  /** Any CSS color. Series 1 defaults to chart-1, series 2 to a soft neutral, series 3 to chart-4. */
  color?: string;
}

export interface PairedBarDatum {
  /** Shown in the tooltip, and on the x-axis unless `group` is set. */
  label: string;
  /** Points sharing a consecutive `group` get one centered x-axis label, e.g. weeks under their month. */
  group?: string;
  values: Record<string, number>;
}

export interface PairedBarChartProps extends Omit<
  React.ComponentProps<"div">,
  "title" | "children"
> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Controls at the top right, such as a period select. */
  actions?: React.ReactNode;
  data: PairedBarDatum[];
  series: PairedBarSeries[];
  /** Formats axis ticks and tooltip values. */
  valueFormatter?: (value: number) => string;
  /** Plot height in pixels. Defaults to 220. */
  height?: number;
  /** Print every nth x label. Defaults to fitting labels to the width. Ignored when data has groups. */
  xLabelEvery?: number;
  /** Widest bar in pixels. Bars shrink on narrow plots. Defaults to 6. */
  barWidth?: number;
}

const DEFAULT_COLORS = [
  "var(--color-chart-1)",
  "color-mix(in oklab, var(--color-muted-foreground) 35%, transparent)",
  "var(--color-chart-4)",
];

const defaultFormatter = (value: number) =>
  new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

/** Rounds the step up to a readable multiple of a power of ten, so the tallest bar fills most of the plot. */
function niceScale(max: number, steps = 4) {
  if (!(max > 0)) return { max: steps, ticks: [0, 1, 2, 3, 4] };
  const raw = max / steps;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step =
    [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]
      .map((m) => m * power)
      .find((s) => s >= raw * 1.02) ??
    10 * power;
  return {
    max: step * steps,
    ticks: Array.from({ length: steps + 1 }, (_, i) => +(i * step).toFixed(10)),
  };
}

function PairedBarChart({
  title,
  description,
  actions,
  data,
  series,
  valueFormatter = defaultFormatter,
  height = 220,
  xLabelEvery,
  barWidth = 6,
  className,
  ...props
}: PairedBarChartProps) {
  const id = React.useId();
  const [active, setActive] = React.useState<number | null>(null);
  const [focused, setFocused] = React.useState(false);
  const [plotWidth, setPlotWidth] = React.useState(0);
  const plotRef = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => {
    const node = plotRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) =>
      setPlotWidth(entry.contentRect.width),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const colors = series.map(
    (s, i) => s.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length],
  );
  const peak = Math.max(
    0,
    ...data.flatMap((d) => series.map((s) => d.values[s.key] ?? 0)),
  );
  const scale = niceScale(peak);
  const longestTick = scale.ticks
    .map(valueFormatter)
    .reduce((a, b) => (b.length > a.length ? b : a), "");

  // X-axis labels: runs of `group`, or every nth point.
  const grouped = data.some((d) => d.group != null);
  const xLabels: { label: string; start: number; span: number }[] = [];
  if (grouped) {
    data.forEach((d, i) => {
      const last = xLabels.at(-1);
      const group = d.group ?? d.label;
      if (last && last.label === group && last.start + last.span === i)
        last.span += 1;
      else xLabels.push({ label: group, start: i, span: 1 });
    });
    // Drop alternate group labels until they fit the plot width.
    const widest =
      Math.max(...xLabels.map((x) => x.label.length), 1) * 6.5 + 10;
    const narrowest = Math.min(...xLabels.map((x) => x.span), 1e9);
    const stride = plotWidth
      ? Math.max(
          1,
          Math.ceil(
            widest / ((plotWidth / Math.max(data.length, 1)) * narrowest),
          ),
        )
      : 1;
    if (stride > 1) {
      const kept = xLabels.filter((_, i) => i % stride === 0);
      xLabels.length = 0;
      xLabels.push(...kept);
    }
  } else {
    const fit = plotWidth
      ? Math.ceil(
          (Math.max(...data.map((d) => d.label.length), 1) * 7 + 12) /
            (plotWidth / Math.max(data.length, 1)),
        )
      : 1;
    const every = Math.max(1, xLabelEvery ?? fit);
    data.forEach((d, i) => {
      if (i % every === 0) xLabels.push({ label: d.label, start: i, span: 1 });
    });
  }

  const n = data.length;
  // On crowded plots, halve the gap inside a bucket so bars keep some body.
  const tight =
    plotWidth > 0 && plotWidth / Math.max(n, 1) < series.length * 5 + 2;
  const current = active != null && active < n ? active : null;
  const datum = current != null ? data[current] : null;
  const columnTop =
    datum != null
      ? 1 -
        Math.max(0, ...series.map((s) => datum.values[s.key] ?? 0)) / scale.max
      : 0;
  const tooltipHeight = 40 + series.length * 22;

  const move = (index: number) =>
    setActive(Math.max(0, Math.min(n - 1, index)));

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const from = current ?? -1;
    if (event.key === "ArrowRight") move(from + 1);
    else if (event.key === "ArrowLeft") move(from < 0 ? n - 1 : from - 1);
    else if (event.key === "Home") move(0);
    else if (event.key === "End") move(n - 1);
    else if (event.key === "Escape") setActive(null);
    else return;
    event.preventDefault();
  };

  const describe = (d: PairedBarDatum) =>
    `${d.label}: ${series
      .map((s) => `${s.label} ${valueFormatter(d.values[s.key] ?? 0)}`)
      .join(", ")}`;

  return (
    <div
      data-slot="paired-bar-chart"
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-2xl border bg-card pb-4 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]",
        className,
      )}
      {...props}
    >
      {title || description || actions ? (
        <div
          data-slot="paired-bar-chart-header"
          className="flex items-start justify-between gap-3 px-5 pt-5"
        >
          <div className="min-w-0">
            {title ? (
              <h3 className="text-[15px] leading-6 font-medium">{title}</h3>
            ) : null}
            {description ? (
              <p className="text-[13px] leading-5 text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          {actions ? (
            <div className="flex shrink-0 items-center gap-2">{actions}</div>
          ) : null}
        </div>
      ) : null}

      <ul
        data-slot="paired-bar-chart-legend"
        className={cn(
          "flex flex-wrap items-center gap-x-4 gap-y-1 px-5 text-[12px] leading-4 text-muted-foreground",
          !(title || description || actions) && "pt-5",
        )}
      >
        {series.map((s, i) => (
          <li key={s.key} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2 rounded-[2px]"
              style={{ background: colors[i] }}
            />
            {s.label}
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 pr-5 pl-4">
        <div
          aria-hidden="true"
          data-slot="paired-bar-chart-y-axis"
          className="relative text-right text-[11px] leading-4 text-muted-foreground tabular-nums"
          style={{ height }}
        >
          <span className="invisible block h-0 overflow-hidden">
            {longestTick}
          </span>
          {scale.ticks.map((tick) => (
            <span
              key={tick}
              className="absolute right-0 translate-y-1/2 whitespace-nowrap"
              style={{ bottom: `${(tick / scale.max) * 100}%` }}
            >
              {valueFormatter(tick)}
            </span>
          ))}
        </div>

        <div
          ref={plotRef}
          role="group"
          tabIndex={n ? 0 : -1}
          aria-roledescription="bar chart"
          aria-label={
            typeof title === "string"
              ? `${title}. Use left and right arrows to read each column.`
              : "Bar chart. Use left and right arrows to read each column."
          }
          aria-describedby={`${id}-live`}
          data-slot="paired-bar-chart-plot"
          className="relative rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card"
          style={{ height }}
          onKeyDown={onKeyDown}
          onFocus={() => {
            setFocused(true);
            if (current == null && n) setActive(0);
          }}
          onBlur={() => {
            setFocused(false);
            setActive(null);
          }}
          onPointerLeave={() => {
            if (!focused) setActive(null);
          }}
        >
          {scale.ticks.map((tick) => (
            <div
              key={tick}
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-x-0 border-t",
                tick === 0
                  ? "border-border"
                  : "border-dashed border-border/70 dark:border-border/80",
              )}
              style={{ bottom: `${(tick / scale.max) * 100}%` }}
            />
          ))}

          <div className="absolute inset-0 flex">
            {data.map((d, i) => {
              const isActive = current === i;
              const dimmed = current != null && !isActive;
              return (
                <div
                  key={i}
                  data-slot="paired-bar-chart-column"
                  data-active={isActive || undefined}
                  className="relative flex h-full min-w-0 flex-1 items-end justify-center px-px"
                  style={{ gap: tight ? 1 : 2 }}
                  onPointerEnter={() => setActive(i)}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-y-0 left-1/2 w-[calc(100%-2px)] max-w-10 -translate-x-1/2 rounded-md bg-foreground/[0.04] opacity-0 transition-opacity duration-150 dark:bg-white/[0.05]",
                      isActive && "opacity-100",
                    )}
                  />
                  {series.map((s, j) => {
                    const value = d.values[s.key] ?? 0;
                    return (
                      <span
                        key={s.key}
                        aria-hidden="true"
                        data-slot="paired-bar-chart-bar"
                        className={cn(
                          "relative min-w-px origin-bottom rounded-full transition-[opacity,scale] duration-200 ease-out starting:scale-y-0 motion-reduce:transition-none",
                          dimmed && "opacity-35",
                        )}
                        style={{
                          flex: `0 1 ${barWidth}px`,
                          height:
                            value > 0
                              ? `max(${Math.min(barWidth, 3)}px, ${(value / scale.max) * 100}%)`
                              : 0,
                          background: colors[j],
                        }}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>

          {datum != null && current != null ? (
            <div
              aria-hidden="true"
              data-slot="paired-bar-chart-tooltip"
              className="pointer-events-none absolute z-10 min-w-36 rounded-xl border bg-popover px-3 py-2.5 text-popover-foreground shadow-[0_8px_24px_-6px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.06)] dark:shadow-[0_8px_24px_-6px_rgb(0_0_0/0.6)]"
              style={{
                top: `clamp(0px, calc(${columnTop * 100}% - 8px), calc(100% - ${tooltipHeight}px))`,
                ...(current < n / 2
                  ? { left: `calc(${((current + 1) / n) * 100}% + 6px)` }
                  : { right: `calc(${(1 - current / n) * 100}% + 6px)` }),
              }}
            >
              <p className="mb-1.5 text-[12px] leading-4 font-medium">
                {datum.label}
              </p>
              <ul className="flex flex-col gap-1">
                {series.map((s, j) => (
                  <li
                    key={s.key}
                    className="flex items-center gap-2 text-[12px] leading-4"
                  >
                    <span
                      className="size-2 shrink-0 rounded-[2px]"
                      style={{ background: colors[j] }}
                    />
                    <span className="text-muted-foreground">{s.label}</span>
                    <span className="ml-auto pl-3 font-medium tabular-nums">
                      {valueFormatter(datum.values[s.key] ?? 0)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <span id={`${id}-live`} aria-live="polite" className="sr-only">
            {datum && focused ? describe(datum) : ""}
          </span>
        </div>

        <div aria-hidden="true" />
        <div
          aria-hidden="true"
          data-slot="paired-bar-chart-x-axis"
          className="relative mt-2 h-4 text-[11px] leading-4 text-muted-foreground"
        >
          {xLabels.map((x) => (
            <span
              key={x.start}
              className={cn(
                "absolute top-0 -translate-x-1/2 truncate text-center transition-colors duration-150",
                current != null &&
                  current >= x.start &&
                  current < x.start + x.span &&
                  "text-foreground",
              )}
              style={{
                left: `${((x.start + x.span / 2) / Math.max(n, 1)) * 100}%`,
                maxWidth: `${Math.max(x.span, xLabelEvery ?? 1) * (100 / Math.max(n, 1)) * (plotWidth / 100) + 24}px`,
              }}
            >
              {x.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export { PairedBarChart };
