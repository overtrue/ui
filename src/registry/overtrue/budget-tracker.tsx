"use client";

import * as React from "react";
import {
  IconAlertTriangle,
  IconCheck,
  IconCloud,
  IconDeviceLaptop,
  IconPencil,
  IconPlane,
  IconSchool,
  IconSpeakerphone,
  IconToolsKitchen2,
  IconUsers,
  IconAppWindow,
} from "@tabler/icons-react";

import { cn } from "@/lib/utils";
import { FilterTabs } from "./filter-tabs";

export type BudgetTone =
  | "blue"
  | "violet"
  | "teal"
  | "amber"
  | "rose"
  | "lime"
  | "orange"
  | "indigo";

/** Gradient stops for the icon tile and the solid color used in bars and legends. */
const TONES: Record<BudgetTone, { from: string; to: string; solid: string }> = {
  blue: { from: "oklch(0.74 0.14 248)", to: "oklch(0.58 0.2 260)", solid: "oklch(0.64 0.17 255)" },
  violet: { from: "oklch(0.74 0.15 295)", to: "oklch(0.56 0.22 290)", solid: "oklch(0.64 0.19 292)" },
  teal: { from: "oklch(0.8 0.12 195)", to: "oklch(0.64 0.13 210)", solid: "oklch(0.7 0.12 200)" },
  amber: { from: "oklch(0.86 0.15 88)", to: "oklch(0.75 0.17 65)", solid: "oklch(0.8 0.16 78)" },
  rose: { from: "oklch(0.76 0.15 12)", to: "oklch(0.6 0.21 15)", solid: "oklch(0.67 0.19 14)" },
  lime: { from: "oklch(0.88 0.18 128)", to: "oklch(0.72 0.19 140)", solid: "oklch(0.78 0.18 135)" },
  orange: { from: "oklch(0.82 0.14 55)", to: "oklch(0.68 0.19 40)", solid: "oklch(0.73 0.17 47)" },
  indigo: { from: "oklch(0.7 0.13 275)", to: "oklch(0.5 0.19 275)", solid: "oklch(0.6 0.17 275)" },
};
const TONE_ORDER: BudgetTone[] = ["blue", "violet", "teal", "amber", "rose", "lime", "orange", "indigo"];

const HATCH =
  "repeating-linear-gradient(135deg, color-mix(in oklab, currentColor 28%, transparent) 0 1.5px, transparent 1.5px 5px)";

export type BudgetStatus = "on-track" | "at-risk" | "over";

export interface BudgetCategory {
  id: string;
  name: string;
  /** Spent so far this period, in whole currency units. */
  spent: number;
  /** The budget for the whole period. Editable inline. */
  limit: number;
  /** A 14–16px icon drawn in white on the gradient tile. */
  icon?: React.ReactNode;
  /** Color of the icon tile, the bar and the summary segment. Cycles through the tones by default. */
  tone?: BudgetTone;
}

export interface BudgetTrackerData {
  title?: string;
  /** The budget period, e.g. "November 2026". */
  period: string;
  /** ISO currency code. Defaults to USD. */
  currency?: string;
  /** Days of the period already past, including today. Drives the pace markers. */
  daysElapsed: number;
  daysInPeriod: number;
  categories: BudgetCategory[];
}

export interface BudgetTrackerProps extends Omit<React.ComponentProps<"section">, "title"> {
  data: BudgetTrackerData;
  locale?: string;
  /** Share of the limit at which a category turns amber. Defaults to 0.85. */
  warnAt?: number;
  /** Called after a limit is edited inline. The block keeps the new limit in local state either way. */
  onLimitChange?: (id: string, limit: number) => void;
}

type Filter = "all" | BudgetStatus;

/** Over when spending passed the limit; at risk when it is near the limit or running well ahead of the calendar. */
export function getBudgetStatus(
  spent: number,
  limit: number,
  pace: number,
  warnAt = 0.85,
): BudgetStatus {
  if (spent > limit) return "over";
  if (spent >= limit * warnAt) return "at-risk";
  if (pace > 0 && spent / pace > limit * 1.1) return "at-risk";
  return "on-track";
}

const STATUS_LABEL: Record<BudgetStatus, string> = {
  "on-track": "On track",
  "at-risk": "At risk",
  over: "Over",
};

/** Monthly budgets by category: totals, one bar for the whole budget, and a row per category with pace and an editable limit. */
export function BudgetTracker({
  data,
  locale = "en-US",
  warnAt = 0.85,
  onLimitChange,
  className,
  ...props
}: BudgetTrackerProps) {
  const currency = data.currency ?? "USD";
  const money = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }),
    [locale, currency],
  );
  const percent = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }),
    [locale],
  );
  const [limits, setLimits] = React.useState<Record<string, number>>({});
  const [filter, setFilter] = React.useState<Filter>("all");
  const [active, setActive] = React.useState<string | null>(null);

  const pace = data.daysInPeriod > 0 ? Math.min(1, Math.max(0, data.daysElapsed / data.daysInPeriod)) : 0;
  const daysLeft = Math.max(0, data.daysInPeriod - data.daysElapsed);

  const rows = data.categories.map((category, index) => {
    const limit = limits[category.id] ?? category.limit;
    const tone = TONES[category.tone ?? TONE_ORDER[index % TONE_ORDER.length]];
    return {
      ...category,
      limit,
      tone,
      status: getBudgetStatus(category.spent, limit, pace, warnAt),
    };
  });
  const totalLimit = rows.reduce((sum, row) => sum + row.limit, 0);
  const totalSpent = rows.reduce((sum, row) => sum + row.spent, 0);
  const remaining = totalLimit - totalSpent;
  const expected = totalLimit * pace;
  const projected = pace > 0 ? totalSpent / pace : totalSpent;
  const scale = Math.max(totalLimit, totalSpent) || 1;
  const counts = {
    "on-track": rows.filter((row) => row.status === "on-track").length,
    "at-risk": rows.filter((row) => row.status === "at-risk").length,
    over: rows.filter((row) => row.status === "over").length,
  };
  const visible = filter === "all" ? rows : rows.filter((row) => row.status === filter);

  const commitLimit = (id: string, value: number) => {
    setLimits((current) => ({ ...current, [id]: value }));
    onLimitChange?.(id, value);
  };

  const underPace = expected - totalSpent;

  return (
    <section
      data-slot="budget-tracker"
      aria-label={`${data.title ?? "Budgets"}, ${data.period}`}
      className={cn("@container/budget flex min-w-0 flex-col gap-4 text-foreground", className)}
      {...props}
    >
      <div
        data-slot="budget-tracker-summary"
        className="flex min-w-0 flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
      >
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <h2 className="truncate text-[15px] font-medium">{data.title ?? "Budgets"}</h2>
            <p className="text-[13px] text-muted-foreground">
              {data.period} · day {data.daysElapsed} of {data.daysInPeriod}
            </p>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-medium tabular-nums",
              underPace >= 0 ? "bg-success/10 text-success" : "bg-warning/10 text-warning",
            )}
          >
            {underPace >= 0
              ? `${money.format(underPace)} under pace`
              : `${money.format(-underPace)} ahead of pace`}
          </span>
        </header>

        <dl className="grid grid-cols-2 gap-y-4 @2xl/budget:grid-cols-4">
          <SummaryStat label="Total budget" value={money.format(totalLimit)} hint={`${rows.length} categories`} />
          <SummaryStat
            label="Spent"
            value={money.format(totalSpent)}
            hint={`${percent.format(totalSpent / (totalLimit || 1))} of budget`}
            divided
            dividedNarrow
          />
          <SummaryStat
            label={remaining >= 0 ? "Remaining" : "Over budget"}
            value={money.format(Math.abs(remaining))}
            hint={daysLeft > 0 && remaining > 0 ? `${money.format(remaining / daysLeft)} a day` : undefined}
            tone={remaining < 0 ? "destructive" : undefined}
            divided
          />
          <SummaryStat
            label="Days left"
            value={String(daysLeft)}
            hint={`Projected ${money.format(projected)}`}
            divided
            dividedNarrow
          />
        </dl>

        <div className="flex flex-col gap-3">
          <div className="relative pt-5">
            <span
              aria-hidden="true"
              className="absolute top-0 -translate-x-1/2 text-[11px] whitespace-nowrap text-muted-foreground tabular-nums"
              style={{ left: `${Math.min(92, Math.max(8, ((totalLimit * pace) / scale) * 100))}%` }}
            >
              Today
            </span>
            <div
              data-slot="budget-tracker-bar"
              role="img"
              aria-label={`${money.format(totalSpent)} spent of ${money.format(totalLimit)}. ${rows
                .map((row) => `${row.name} ${money.format(row.spent)}`)
                .join(", ")}`}
              className="relative flex h-3 w-full gap-[2px] rounded-full text-muted-foreground"
            >
              {rows.map((row) => (
                <span
                  key={row.id}
                  data-slot="budget-tracker-segment"
                  className={cn(
                    "h-full min-w-[3px] rounded-[3px] transition-opacity duration-200 first:rounded-l-full motion-reduce:transition-none",
                    active && active !== row.id && "opacity-30",
                  )}
                  style={{
                    width: `${(row.spent / scale) * 100}%`,
                    background: row.status === "over" ? "var(--color-destructive)" : row.tone.solid,
                  }}
                  onMouseEnter={() => setActive(row.id)}
                  onMouseLeave={() => setActive(null)}
                />
              ))}
              {remaining > 0 && (
                <span
                  className="h-full flex-1 rounded-[3px] rounded-r-full bg-muted"
                  style={{ backgroundImage: HATCH }}
                />
              )}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-1 -bottom-1 w-[2px] -translate-x-1/2 rounded-full bg-foreground shadow-[0_0_0_2px_var(--color-card)]"
                style={{ left: `${((totalLimit * pace) / scale) * 100}%` }}
              />
            </div>
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5" aria-label="Categories">
            {rows.map((row) => (
              <li
                key={row.id}
                className={cn(
                  "flex items-center gap-1.5 text-[12px] transition-opacity duration-200 motion-reduce:transition-none",
                  active && active !== row.id && "opacity-40",
                )}
                onMouseEnter={() => setActive(row.id)}
                onMouseLeave={() => setActive(null)}
              >
                <span
                  aria-hidden="true"
                  className="size-2 rounded-[3px]"
                  style={{ background: row.status === "over" ? "var(--color-destructive)" : row.tone.solid }}
                />
                <span className="text-muted-foreground">{row.name}</span>
              </li>
            ))}
            {remaining > 0 && (
              <li className="flex items-center gap-1.5 text-[12px]">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-[3px] bg-muted text-muted-foreground"
                  style={{ backgroundImage: HATCH }}
                />
                <span className="text-muted-foreground">Unspent</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div
        data-slot="budget-tracker-categories"
        className="flex min-w-0 flex-col rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 pb-4">
          <div className="min-w-0">
            <h3 className="text-[15px] font-medium">Categories</h3>
            <p className="text-[13px] text-muted-foreground">
              The tick on each bar marks where spending should be today.
            </p>
          </div>
          <FilterTabs<Filter>
            label="Filter categories"
            className="flex-nowrap overflow-x-auto [scrollbar-width:none]"
            value={filter}
            onValueChange={setFilter}
            items={[
              { value: "all", label: "All", count: rows.length },
              { value: "on-track", label: "On track", count: counts["on-track"] },
              { value: "at-risk", label: "At risk", count: counts["at-risk"] },
              { value: "over", label: "Over", count: counts.over },
            ]}
          />
        </header>
        {visible.length === 0 ? (
          <p className="border-t px-5 py-10 text-center text-[13px] text-muted-foreground">
            No categories are {STATUS_LABEL[filter as BudgetStatus].toLowerCase()} right now.
          </p>
        ) : (
          <ul className="flex flex-col border-t">
            {visible.map((row) => (
              <BudgetRow
                key={row.id}
                row={row}
                pace={pace}
                daysLeft={daysLeft}
                money={money}
                percent={percent}
                active={active === row.id}
                onHover={setActive}
                onLimitCommit={(value) => commitLimit(row.id, value)}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function SummaryStat({
  label,
  value,
  hint,
  tone,
  divided,
  dividedNarrow,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "destructive";
  /** Draw a divider before this stat in the four-across layout. */
  divided?: boolean;
  /** Also draw it in the two-across layout. */
  dividedNarrow?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1",
        dividedNarrow && "border-l pl-2.5 @xs/budget:pl-4",
        divided && "@2xl/budget:border-l @2xl/budget:pl-5",
      )}
    >
      <dt className="truncate text-[13px] text-muted-foreground">{label}</dt>
      <dd className="flex flex-col gap-0.5">
        <span
          className={cn(
            "text-xl leading-7 font-medium tracking-tight tabular-nums @xs/budget:text-2xl",
            tone === "destructive" && "text-destructive",
          )}
        >
          {value}
        </span>
        {hint && <span className="text-[12px] text-muted-foreground tabular-nums">{hint}</span>}
      </dd>
    </div>
  );
}

interface ResolvedRow extends Omit<BudgetCategory, "tone"> {
  tone: { from: string; to: string; solid: string };
  status: BudgetStatus;
}

function BudgetRow({
  row,
  pace,
  daysLeft,
  money,
  percent,
  active,
  onHover,
  onLimitCommit,
}: {
  row: ResolvedRow;
  pace: number;
  daysLeft: number;
  money: Intl.NumberFormat;
  percent: Intl.NumberFormat;
  active: boolean;
  onHover: (id: string | null) => void;
  onLimitCommit: (value: number) => void;
}) {
  const ratio = row.limit > 0 ? row.spent / row.limit : row.spent > 0 ? Infinity : 0;
  const left = row.limit - row.spent;
  const projected = pace > 0 ? row.spent / pace : row.spent;
  const fill =
    row.status === "over"
      ? "var(--color-destructive)"
      : row.status === "at-risk"
        ? "var(--color-warning)"
        : row.tone.solid;

  let note: React.ReactNode;
  if (row.status === "over") {
    note = (
      <span className="inline-flex items-center gap-1 font-medium text-destructive">
        <IconAlertTriangle aria-hidden="true" size={13} stroke={2} />
        Over by {money.format(-left)}
      </span>
    );
  } else if (row.status === "at-risk") {
    note = (
      <span className="text-warning">
        {money.format(left)} left · on pace for {money.format(projected)}
      </span>
    );
  } else {
    note = (
      <span>
        {money.format(left)} left
        {daysLeft > 0 ? ` · ${money.format(left / daysLeft)}/day` : ""}
      </span>
    );
  }

  return (
    <li
      data-slot="budget-tracker-row"
      data-status={row.status}
      onMouseEnter={() => onHover(row.id)}
      onMouseLeave={() => onHover(null)}
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 border-b px-5 py-4 transition-colors duration-150 [grid-template-areas:'name_amount'_'bar_bar'] last:border-b-0 motion-reduce:transition-none @2xl/budget:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_9.5rem] @2xl/budget:[grid-template-areas:'name_bar_amount']",
        active && "bg-muted/40 dark:bg-white/[0.02]",
      )}
    >
      <div className="flex min-w-0 items-center gap-3 [grid-area:name]">
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-[9px] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.4),inset_0_0_0_1px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.12)] [&_svg]:size-4 [&_svg]:drop-shadow-[0_1px_0_rgb(0_0_0/0.12)]"
          style={{ backgroundImage: `linear-gradient(180deg, ${row.tone.from}, ${row.tone.to})` }}
        >
          {row.icon ?? <span className="text-[12px] font-semibold">{row.name.slice(0, 1)}</span>}
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-[14px] font-medium">{row.name}</span>
          <span className="truncate text-[12px] text-muted-foreground tabular-nums">{note}</span>
        </div>
      </div>

      <div className="flex min-w-0 items-center gap-3 [grid-area:bar]">
        <div
          role="meter"
          aria-label={`${row.name} spending`}
          aria-valuemin={0}
          aria-valuemax={row.limit}
          aria-valuenow={row.spent}
          aria-valuetext={`${money.format(row.spent)} of ${money.format(row.limit)}, ${STATUS_LABEL[row.status].toLowerCase()}`}
          className="relative h-2 min-w-0 flex-1 rounded-full bg-muted dark:bg-white/[0.06]"
        >
          <span
            className="absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-300 ease-out motion-reduce:transition-none"
            style={{ width: `${Math.min(1, ratio) * 100}%`, background: fill }}
          />
          {row.status === "over" && (
            <span
              aria-hidden="true"
              className="absolute inset-y-0 right-0 rounded-r-full text-destructive-foreground/50"
              style={{
                width: `${Math.min(60, (1 - 1 / ratio) * 100)}%`,
                backgroundImage:
                  "repeating-linear-gradient(135deg, rgb(255 255 255 / 0.45) 0 1.5px, transparent 1.5px 5px)",
              }}
            />
          )}
          <span
            aria-hidden="true"
            title={`Expected by today: ${money.format(row.limit * pace)}`}
            className="absolute -top-[3px] -bottom-[3px] w-[2px] -translate-x-1/2 rounded-full bg-foreground/70 shadow-[0_0_0_2px_var(--color-card)]"
            style={{ left: `${pace * 100}%` }}
          />
        </div>
        <span
          className={cn(
            "w-10 shrink-0 text-right text-[12px] tabular-nums",
            row.status === "over"
              ? "font-medium text-destructive"
              : row.status === "at-risk"
                ? "font-medium text-warning"
                : "text-muted-foreground",
          )}
        >
          {percent.format(ratio === Infinity ? 1 : ratio)}
        </span>
      </div>

      <div className="flex flex-col items-end text-right [grid-area:amount]">
        <span className="text-[15px] leading-5 font-medium tracking-tight tabular-nums">
          {money.format(row.spent)}
        </span>
        <LimitEditor
          name={row.name}
          limit={row.limit}
          money={money}
          onCommit={onLimitCommit}
        />
      </div>
    </li>
  );
}

function LimitEditor({
  name,
  limit,
  money,
  onCommit,
}: {
  name: string;
  limit: number;
  money: Intl.NumberFormat;
  onCommit: (value: number) => void;
}) {
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(String(limit));
  const input = React.useRef<HTMLInputElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const cancelled = React.useRef(false);
  const returnFocus = React.useRef(false);

  React.useEffect(() => {
    if (editing) {
      input.current?.focus();
      input.current?.select();
    } else if (returnFocus.current) {
      returnFocus.current = false;
      trigger.current?.focus();
    }
  }, [editing]);

  const start = () => {
    cancelled.current = false;
    setDraft(String(limit));
    setEditing(true);
  };
  const finish = () => {
    if (!cancelled.current) {
      const value = Math.round(Number(draft));
      if (Number.isFinite(value) && value > 0 && value !== limit) onCommit(value);
    }
    setEditing(false);
  };

  if (!editing) {
    return (
      <button
        ref={trigger}
        type="button"
        onClick={start}
        aria-label={`Edit ${name} limit, currently ${money.format(limit)}`}
        className="group/limit -mr-1.5 inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[12px] text-muted-foreground tabular-nums outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        of {money.format(limit)}
        <IconPencil
          aria-hidden="true"
          size={12}
          stroke={1.75}
          className="opacity-50 transition-opacity group-hover/limit:opacity-100"
        />
      </button>
    );
  }

  return (
    <form
      className="-mr-1 mt-0.5 flex items-center gap-1"
      onSubmit={(event) => {
        event.preventDefault();
        returnFocus.current = true;
        input.current?.blur();
      }}
    >
      <label className="flex h-7 items-center gap-0.5 rounded-lg border bg-background pr-1 pl-2 text-[12px] text-muted-foreground focus-within:ring-2 focus-within:ring-ring">
        <span aria-hidden="true">$</span>
        <span className="sr-only">{name} limit</span>
        <input
          ref={input}
          type="number"
          inputMode="numeric"
          min={1}
          step="any"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={finish}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              cancelled.current = true;
              returnFocus.current = true;
              input.current?.blur();
            }
          }}
          className="w-16 bg-transparent text-right text-[12px] text-foreground tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
      </label>
      <button
        type="submit"
        aria-label="Save limit"
        onMouseDown={(event) => event.preventDefault()}
        className="grid size-7 place-items-center rounded-lg bg-foreground text-background outline-none hover:bg-foreground/90 focus-visible:ring-2 focus-visible:ring-ring"
      >
        <IconCheck aria-hidden="true" size={14} stroke={2} />
      </button>
    </form>
  );
}

/* Sample data --------------------------------------------------------------- */

/** Fictional November budgets for Acme Studio, a product design studio. Totals reconcile. */
export const sampleBudgetTracker: BudgetTrackerData = {
  title: "Budgets",
  period: "November 2026",
  currency: "USD",
  daysElapsed: 21,
  daysInPeriod: 30,
  categories: [
    {
      id: "contractors",
      name: "Contractors",
      spent: 11650,
      limit: 18000,
      tone: "blue",
      icon: <IconUsers />,
    },
    {
      id: "marketing",
      name: "Marketing",
      spent: 3980,
      limit: 6500,
      tone: "violet",
      icon: <IconSpeakerphone />,
    },
    {
      id: "software",
      name: "Software & SaaS",
      spent: 4310,
      limit: 4800,
      tone: "teal",
      icon: <IconAppWindow />,
    },
    {
      id: "equipment",
      name: "Equipment",
      spent: 2140,
      limit: 5000,
      tone: "indigo",
      icon: <IconDeviceLaptop />,
    },
    {
      id: "travel",
      name: "Travel",
      spent: 3745,
      limit: 3200,
      tone: "orange",
      icon: <IconPlane />,
    },
    {
      id: "hosting",
      name: "Cloud & hosting",
      spent: 1510,
      limit: 2400,
      tone: "lime",
      icon: <IconCloud />,
    },
    {
      id: "meals",
      name: "Meals & events",
      spent: 1690,
      limit: 1800,
      tone: "rose",
      icon: <IconToolsKitchen2 />,
    },
    {
      id: "training",
      name: "Training",
      spent: 380,
      limit: 1200,
      tone: "amber",
      icon: <IconSchool />,
    },
  ],
};
