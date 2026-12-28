"use client";

import * as React from "react";
import { IconInfoCircle as Info } from "@tabler/icons-react";

import { cn } from "@/lib/utils";

/** One kind of content in the context window, e.g. system prompt, tool definitions, or messages. */
export interface ContextWindowSegment {
  id: string;
  label: string;
  /** Tokens. */
  value: number;
  /** Any CSS color. Defaults to `var(--color-chart-1)` … `chart-5` by index. */
  color?: string;
}

export interface ContextWindowProps extends Omit<
  React.ComponentProps<"div">,
  "title" | "children"
> {
  /** Defaults to "Context window". */
  title?: React.ReactNode;
  /** Context size in tokens, e.g. 200000. */
  limit: number;
  /** Filled in order, starting at the top left of the grid. */
  segments: ContextWindowSegment[];
  /** Compaction point in tokens. Draws a dashed line and tints the cells past it. */
  threshold?: number;
  /** Number of cells; each stands for `limit / cells` tokens. Defaults to 200. */
  cells?: number;
  /** Cells per row. Defaults to 20. */
  columns?: number;
  /** Replaces the default footer text ("Compaction starts at 160k"). */
  footer?: React.ReactNode;
  /** Placed at the bottom right, e.g. a "Compact now" button. */
  action?: React.ReactNode;
  /** Formats token counts. Defaults to "78.8k" style. */
  formatValue?: (tokens: number) => string;
  /** Label for the unused part of the window. Defaults to "Free". */
  freeLabel?: string;
}

const FREE = "__free__";

/** `6000 → "6.0k"`, `124800 → "124.8k"`, `200000 → "200k"`. */
function formatTokens(value: number) {
  const abs = Math.abs(value);
  if (abs >= 1e6) return `${trim(value / 1e6)}M`;
  if (abs >= 1e3) return `${trim(value / 1e3)}k`;
  return `${Math.round(value)}`;
  function trim(n: number) {
    const fixed = n.toFixed(1);
    return Math.abs(n) >= 100 && fixed.endsWith(".0") ? fixed.slice(0, -2) : fixed;
  }
}

const keyframes =
  "@keyframes context-window-in{from{opacity:0;transform:scale(.5)}}";

function ContextWindow({
  title = "Context window",
  limit,
  segments,
  threshold,
  cells: cellCount = 200,
  columns = 20,
  footer,
  action,
  formatValue = formatTokens,
  freeLabel = "Free",
  className,
  ...props
}: ContextWindowProps) {
  const [highlight, setHighlight] = React.useState<string | null>(null);
  const total = Math.max(1, cellCount);
  const cols = Math.max(1, Math.min(columns, total));
  const rows = Math.ceil(total / cols);
  const perCell = limit / total;

  const items = segments
    .filter((s) => Number.isFinite(s.value) && s.value >= 0)
    .map((s, index) => ({
      ...s,
      color: s.color ?? `var(--color-chart-${(index % 5) + 1})`,
    }));
  const used = items.reduce((sum, s) => sum + s.value, 0);
  const free = Math.max(0, limit - used);

  // Cumulative rounding keeps the cell counts reconciled with the total.
  const owner: (number | null)[] = new Array(total).fill(null);
  let running = 0;
  items.forEach((s, index) => {
    const from = Math.min(total, Math.round(running / perCell));
    running += s.value;
    const to = Math.min(total, Math.round(running / perCell));
    for (let i = from; i < to; i++) owner[i] = index;
  });

  const thresholdCell =
    threshold !== undefined && threshold > 0 && threshold < limit
      ? Math.round(threshold / perCell)
      : null;
  const over = threshold !== undefined && used >= threshold;

  const legend = [
    ...items.map((s) => ({ id: s.id, label: s.label, value: s.value, color: s.color })),
    { id: FREE, label: freeLabel, value: free, color: undefined },
  ];

  const onGridPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-segment]",
    );
    if (cell) setHighlight(cell.dataset.segment ?? null);
  };

  const summary = `${formatValue(used)} of ${formatValue(limit)} tokens used. ${items
    .map((s) => `${s.label} ${formatValue(s.value)}`)
    .join(", ")}.`;

  // Positions of grid gaps as a share of the grid box: (index × (size + gap)) − gap/2.
  const gap = 3;
  const lineAtCol = (c: number) => `calc(${c} * (100% + ${gap}px) / ${cols} - ${gap / 2}px)`;
  const lineAtRow = (r: number) => `calc(${r} * (100% + ${gap}px) / ${rows} - ${gap / 2}px)`;
  const dashH =
    "repeating-linear-gradient(90deg, var(--color-warning) 0 3px, transparent 3px 6px)";
  const dashV =
    "repeating-linear-gradient(180deg, var(--color-warning) 0 3px, transparent 3px 6px)";

  return (
    <div
      data-slot="context-window"
      className={cn(
        "@container/context-window flex min-w-0 flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]",
        className,
      )}
      {...props}
    >
      <style>{keyframes}</style>
      <div
        data-slot="context-window-header"
        className="flex items-baseline justify-between gap-3"
      >
        <h3 className="truncate text-[15px] font-medium">{title}</h3>
        <p
          className={cn(
            "shrink-0 text-[13px] text-muted-foreground tabular-nums",
            used > limit && "text-destructive",
          )}
        >
          {formatValue(used)} of {formatValue(limit)}
        </p>
      </div>

      <div className="flex flex-col gap-5 @sm/context-window:flex-row @sm/context-window:items-stretch @sm/context-window:gap-5">
        <div
          data-slot="context-window-grid"
          role="img"
          aria-label={summary}
          onPointerOver={onGridPointer}
          onPointerLeave={() => setHighlight(null)}
          className="relative grid w-full max-w-[22rem] min-w-0 flex-1 self-start"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap,
          }}
        >
          {owner.map((index, i) => {
            const id = index === null ? FREE : items[index].id;
            const past = thresholdCell !== null && i >= thresholdCell;
            const dim = highlight !== null && highlight !== id;
            return (
              <div
                key={i}
                data-segment={id}
                data-slot="context-window-cell"
                className={cn(
                  "aspect-square rounded-[3px] motion-safe:animate-[context-window-in_360ms_cubic-bezier(0.22,1,0.36,1)_backwards]",
                  "[transition:background-color_420ms_cubic-bezier(0.22,1,0.36,1)_var(--d),opacity_150ms_ease-out,transform_150ms_ease-out] motion-reduce:transition-none",
                  index === null &&
                    (past
                      ? "bg-[color-mix(in_oklab,var(--color-warning)_15%,var(--color-card))] dark:bg-[color-mix(in_oklab,var(--color-warning)_14%,var(--color-card))]"
                      : "bg-foreground/[0.07] dark:bg-white/[0.06]"),
                  dim && "opacity-25",
                  highlight === id && id !== FREE && "scale-[1.08]",
                )}
                style={
                  {
                    "--d": `${Math.round((i % cols) * 6 + Math.floor(i / cols) * 14)}ms`,
                    animationDelay: `${Math.floor(i / cols) * 28 + (i % cols) * 9}ms`,
                    backgroundColor:
                      index === null ? undefined : items[index].color,
                  } as React.CSSProperties
                }
              />
            );
          })}
          {thresholdCell !== null ? (
            <ThresholdLine
              cell={thresholdCell}
              cols={cols}
              lineAtCol={lineAtCol}
              lineAtRow={lineAtRow}
              dashH={dashH}
              dashV={dashV}
            />
          ) : null}
        </div>

        <ul
          data-slot="context-window-legend"
          aria-label="Breakdown"
          className="flex min-w-0 flex-col justify-between gap-0.5 @sm/context-window:w-36 @sm/context-window:shrink-0"
          onPointerLeave={() => setHighlight(null)}
        >
          {legend.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                data-slot="context-window-legend-item"
                aria-pressed={highlight === item.id}
                onPointerEnter={() => setHighlight(item.id)}
                onFocus={() => setHighlight(item.id)}
                onBlur={() => setHighlight(null)}
                className={cn(
                  "-mx-1.5 flex w-[calc(100%+0.75rem)] items-center gap-2.5 rounded-md px-1.5 py-0.5 text-left text-[13px] transition-opacity duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                  highlight !== null && highlight !== item.id && "opacity-40",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-2.5 shrink-0 rounded-[3px]",
                    item.id === FREE &&
                      "bg-foreground/[0.04] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--color-foreground)_24%,transparent)]",
                  )}
                  style={item.color ? { backgroundColor: item.color } : undefined}
                />
                <span className="min-w-0 flex-1 truncate text-foreground/80">
                  {item.label}
                </span>
                <span className="shrink-0 text-muted-foreground tabular-nums">
                  {formatValue(item.value)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {footer !== null && (footer !== undefined || threshold !== undefined || action) ? (
        <div
          data-slot="context-window-footer"
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3"
        >
          <div className="flex min-w-0 flex-[1_1_8rem] items-center gap-2 text-[13px] leading-5 wrap-anywhere text-muted-foreground">
            {footer ??
              (threshold !== undefined ? (
                <>
                  <Info
                    aria-hidden
                    className="size-4 shrink-0 text-warning"
                    stroke={1.75}
                  />
                  <span>
                    {over
                      ? `Past the ${formatValue(threshold)} compaction point`
                      : `Compaction starts at ${formatValue(threshold)}`}
                  </span>
                </>
              ) : null)}
          </div>
          {action ? <div className="ms-auto shrink-0">{action}</div> : null}
        </div>
      ) : null}
    </div>
  );
}

function ThresholdLine({
  cell,
  cols,
  lineAtCol,
  lineAtRow,
  dashH,
  dashV,
}: {
  cell: number;
  cols: number;
  lineAtCol: (c: number) => string;
  lineAtRow: (r: number) => string;
  dashH: string;
  dashV: string;
}) {
  const row = Math.floor(cell / cols);
  const col = cell % cols;
  const common = "pointer-events-none absolute opacity-80";
  const edge = (c: number) =>
    c <= 0 ? "0px" : c >= cols ? "100%" : lineAtCol(c);
  if (col === 0) {
    return (
      <span
        aria-hidden
        data-slot="context-window-threshold"
        className={cn(common, "inset-x-0 h-px -translate-y-1/2")}
        style={{ top: lineAtRow(row), backgroundImage: dashH }}
      />
    );
  }
  // A step: under the cells before the threshold in its row, over the cells after it.
  return (
    <span aria-hidden data-slot="context-window-threshold">
      {row > 0 ? (
        <span
          className={cn(common, "h-px -translate-y-1/2")}
          style={{
            top: lineAtRow(row),
            left: lineAtCol(col),
            right: 0,
            backgroundImage: dashH,
          }}
        />
      ) : null}
      <span
        className={cn(common, "w-px -translate-x-1/2")}
        style={{
          left: lineAtCol(col),
          top: row > 0 ? lineAtRow(row) : 0,
          bottom: `calc(100% - ${lineAtRow(row + 1)})`,
          backgroundImage: dashV,
        }}
      />
      <span
        className={cn(common, "h-px -translate-y-1/2")}
        style={{
          top: lineAtRow(row + 1),
          left: 0,
          width: edge(col),
          backgroundImage: dashH,
        }}
      />
    </span>
  );
}

export { ContextWindow, formatTokens };
