"use client";

import * as React from "react";
import { IconBulb } from "@tabler/icons-react";

import { cn } from "@/lib/utils";
import { DeltaBadge } from "./delta-badge";
import { FilterTabs } from "./filter-tabs";
import { NumberTicker } from "./number-ticker";

export interface SpendingCategory {
  id: string;
  label: string;
  /** Any CSS color. Defaults to the chart palette in order. */
  color?: string;
  /** Spend per month, aligned with `months`, oldest first. */
  monthly: number[];
  /** Planned spend per month. */
  monthlyBudget: number;
}

export interface SpendingVendor {
  id: string;
  name: string;
  /** Category id the vendor rolls up into. */
  categoryId: string;
  /** Up to two letters for the logo tile. Defaults to the name's initials. */
  initials?: string;
  /** Spend per month, aligned with `months`. */
  monthly: number[];
}

export interface SpendingPeriod {
  id: string;
  label: string;
  /** How many of the most recent months the period covers. */
  months: number;
  /** The range shown in the header, e.g. "Sep – Nov 2026". */
  range?: string;
}

export interface SpendingInsight {
  id: string;
  /** Period id the insight belongs to. */
  period: string;
  /** Category it is about; hovering the insight highlights it. */
  categoryId?: string;
  tone?: "neutral" | "positive" | "negative";
  title: string;
  body?: string;
}

export interface SpendingAnalysisData {
  title?: string;
  /** What the figures include, e.g. "Operating spend, excluding payroll". */
  scope?: string;
  currency?: string;
  /** Month labels, oldest first, e.g. "Sep". */
  months: string[];
  categories: SpendingCategory[];
  vendors: SpendingVendor[];
  periods: SpendingPeriod[];
  defaultPeriod?: string;
  insights?: SpendingInsight[];
}

export interface SpendingAnalysisProps
  extends Omit<React.ComponentProps<"section">, "title"> {
  data: SpendingAnalysisData;
  /** Controlled period id. */
  period?: string;
  onPeriodChange?: (id: string) => void;
  /** How many vendors to rank. Defaults to 6. */
  vendorLimit?: number;
  locale?: string;
}

const PALETTE = [
  "var(--color-chart-1)",
  "var(--color-chart-4)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-5)",
];

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** The tightest "nice" axis (1, 2, 2.5 or 5 times a power of ten per step) with three to six steps. */
function niceScale(max: number) {
  if (!(max > 0)) return { max: 4, ticks: [0, 1, 2, 3, 4] };
  let best: { max: number; ticks: number[] } | null = null;
  for (const steps of [4, 5, 3, 6]) {
    const raw = max / steps;
    const power = 10 ** Math.floor(Math.log10(raw));
    const step =
      [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ??
      10 * power;
    if (!best || step * steps < best.max)
      best = {
        max: step * steps,
        ticks: Array.from({ length: steps + 1 }, (_, i) => +(i * step).toFixed(10)),
      };
  }
  return best!;
}

function initialsOf(name: string) {
  return name
    .split(/[\s&]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

/** A spending deep-dive: category trend, top vendors, budget variance and insights, all linked by hover. */
export function SpendingAnalysis({
  data,
  period: periodProp,
  onPeriodChange,
  vendorLimit = 6,
  locale = "en-US",
  className,
  ...props
}: SpendingAnalysisProps) {
  const currency = data.currency ?? "USD";
  const money = React.useMemo(() => {
    const exact = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    });
    const compact = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: "compact",
      maximumFractionDigits: 1,
    });
    const signed = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
      signDisplay: "exceptZero",
    });
    // A true minus sign lines up with the plus in tabular figures.
    const signedFormat = (value: number) =>
      signed.format(value).replace("-", "\u2212");
    return { exact, compact, signed: { format: signedFormat } };
  }, [currency, locale]);
  const percent = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "percent",
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }),
    [locale],
  );

  const [periodState, setPeriodState] = React.useState(
    data.defaultPeriod ?? data.periods[0]?.id,
  );
  const periodId = periodProp ?? periodState;
  const period =
    data.periods.find((p) => p.id === periodId) ?? data.periods[0];
  const span = Math.min(period?.months ?? data.months.length, data.months.length);
  const from = data.months.length - span;

  const [hovered, setHovered] = React.useState<string | null>(null);

  const categories = React.useMemo(
    () =>
      data.categories.map((c, i) => {
        const values = c.monthly.slice(from);
        const actual = sum(values);
        const budget = c.monthlyBudget * span;
        const previous =
          from - span >= 0 ? sum(c.monthly.slice(from - span, from)) : null;
        return {
          ...c,
          color: c.color ?? PALETTE[i % PALETTE.length],
          values,
          actual,
          budget,
          previous,
          vendorCount: data.vendors.filter((v) => v.categoryId === c.id)
            .length,
        };
      }),
    [data.categories, data.vendors, from, span],
  );
  const colorOf = (categoryId: string) =>
    categories.find((c) => c.id === categoryId)?.color ?? PALETTE[0];
  const total = sum(categories.map((c) => c.actual));
  const budget = sum(categories.map((c) => c.budget));
  const previousTotal = categories.every((c) => c.previous != null)
    ? sum(categories.map((c) => c.previous ?? 0))
    : null;
  const variance = total - budget;

  const vendors = React.useMemo(
    () =>
      data.vendors
        .map((v) => ({ ...v, amount: sum(v.monthly.slice(from)) }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, vendorLimit),
    [data.vendors, from, vendorLimit],
  );
  const topVendor = vendors[0]?.amount ?? 1;

  const insights = (data.insights ?? []).filter((i) => i.period === period?.id);
  const months = data.months.slice(from);

  const selectPeriod = (next: string) => {
    setPeriodState(next);
    onPeriodChange?.(next);
  };

  const hover = (categoryId: string | null) => ({
    onPointerEnter: () => setHovered(categoryId),
    onPointerLeave: () => setHovered(null),
    onFocus: () => setHovered(categoryId),
    onBlur: () => setHovered(null),
  });

  return (
    <section
      data-slot="spending-analysis"
      data-highlight={hovered ?? undefined}
      aria-label={`${data.title ?? "Spending analysis"}, ${period?.range ?? period?.label}`}
      className={cn(
        "@container/spend flex min-w-0 flex-col gap-4 text-foreground",
        className,
      )}
      {...props}
    >
      <header
        data-slot="spending-analysis-header"
        className="flex flex-wrap items-end justify-between gap-3"
      >
        <div className="min-w-0">
          <h2 className="text-lg leading-7 font-medium tracking-tight">
            {data.title ?? "Spending analysis"}
          </h2>
          <p className="text-[13px] leading-5 text-muted-foreground">
            {data.scope ? `${data.scope} · ` : ""}
            {period?.range ?? period?.label}
          </p>
        </div>
        <FilterTabs
          label="Period"
          items={data.periods.map((p) => ({ value: p.id, label: p.label }))}
          value={period?.id ?? ""}
          onValueChange={selectPeriod}
        />
      </header>

      <dl
        data-slot="spending-analysis-summary"
        className="grid grid-cols-2 gap-y-4 rounded-2xl border bg-card py-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)] @3xl/spend:grid-cols-4"
      >
        <SummaryStat label="Total spend" className="border-r">
          <NumberTicker
            value={total}
            format="currency"
            currency={currency}
            locale={locale}
            formatOptions={{ maximumFractionDigits: 0 }}
            duration={500}
          />
          {previousTotal ? (
            <SummaryHint>
              <DeltaBadge
                delta={(total - previousTotal) / previousTotal}
                invert
                variant="text"
              />
              vs. prior period
            </SummaryHint>
          ) : (
            <SummaryHint>{span} months of data</SummaryHint>
          )}
        </SummaryStat>
        <SummaryStat label="Budget" className="@3xl/spend:border-r">
          <NumberTicker
            value={budget}
            format="currency"
            currency={currency}
            locale={locale}
            formatOptions={{ maximumFractionDigits: 0 }}
            duration={500}
          />
          <SummaryHint>
            {percent.format(budget ? total / budget : 0)} used
          </SummaryHint>
        </SummaryStat>
        <SummaryStat
          label={variance > 0 ? "Over budget" : "Under budget"}
          className="border-r"
        >
          <span className={variance > 0 ? "text-destructive" : "text-success"}>
            {money.exact.format(Math.abs(variance))}
          </span>
          <SummaryHint>
            <DeltaBadge delta={budget ? variance / budget : 0} invert variant="soft" />
            against plan
          </SummaryHint>
        </SummaryStat>
        <SummaryStat label="Average per month">
          <NumberTicker
            value={Math.round(total / Math.max(span, 1))}
            format="currency"
            currency={currency}
            locale={locale}
            formatOptions={{ maximumFractionDigits: 0 }}
            duration={500}
          />
          <SummaryHint>
            {money.compact.format(budget / Math.max(span, 1))} planned
          </SummaryHint>
        </SummaryStat>
      </dl>

      <div className="grid gap-4 @4xl/spend:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <TrendChart
          months={months}
          categories={categories}
          monthlyBudget={sum(data.categories.map((c) => c.monthlyBudget))}
          hovered={hovered}
          setHovered={setHovered}
          money={money}
        />

        <div
          data-slot="spending-analysis-vendors"
          className="flex min-w-0 flex-col rounded-2xl border bg-card pb-3 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
        >
          <div className="flex items-baseline justify-between gap-3 px-5 pt-5">
            <h3 className="text-[15px] leading-6 font-medium">Top vendors</h3>
            <span className="text-[12px] text-muted-foreground">
              Share of spend
            </span>
          </div>
          <ol className="mt-2 flex flex-col px-2">
            {vendors.map((vendor, rank) => {
              const color = colorOf(vendor.categoryId);
              const dim = hovered != null && hovered !== vendor.categoryId;
              const category = categories.find(
                (c) => c.id === vendor.categoryId,
              );
              return (
                <li
                  key={vendor.id}
                  tabIndex={0}
                  data-slot="spending-analysis-vendor"
                  aria-label={`${rank + 1}. ${vendor.name}, ${category?.label}: ${money.exact.format(vendor.amount)}, ${percent.format(total ? vendor.amount / total : 0)} of spend`}
                  className={cn(
                    "group/vendor flex items-center gap-3 rounded-xl px-3 py-2 transition-[opacity,background-color] duration-200 outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-white/[0.04]",
                    dim && "opacity-40",
                  )}
                  {...hover(vendor.categoryId)}
                >
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-[9px] text-[11px] font-semibold tracking-tight"
                    style={{
                      background: `color-mix(in oklab, ${color} 14%, transparent)`,
                      color: `color-mix(in oklab, ${color} 75%, var(--color-foreground))`,
                    }}
                  >
                    {vendor.initials ?? initialsOf(vendor.name)}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="flex items-baseline gap-2">
                      <span className="truncate text-[13px] leading-4 font-medium">
                        {vendor.name}
                      </span>
                      <span className="ml-auto shrink-0 text-[13px] leading-4 font-medium tabular-nums">
                        {money.exact.format(vendor.amount)}
                      </span>
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="relative h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-muted dark:bg-white/[0.06]">
                        <span
                          className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
                          style={{
                            width: `${(vendor.amount / topVendor) * 100}%`,
                            background: color,
                          }}
                        />
                      </span>
                      <span className="w-10 shrink-0 text-right text-[12px] leading-4 text-muted-foreground tabular-nums">
                        {percent.format(total ? vendor.amount / total : 0)}
                      </span>
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {insights.length ? (
        <div
          data-slot="spending-analysis-insights"
          className="grid gap-3 @3xl/spend:grid-cols-2"
        >
          {insights.map((insight) => (
            <div
              key={insight.id}
              tabIndex={insight.categoryId ? 0 : undefined}
              data-slot="spending-analysis-insight"
              className={cn(
                "flex items-start gap-3 rounded-2xl border bg-card p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-[opacity,border-color] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                hovered != null &&
                  insight.categoryId != null &&
                  hovered !== insight.categoryId &&
                  "opacity-50",
              )}
              {...(insight.categoryId ? hover(insight.categoryId) : {})}
            >
              <span
                aria-hidden="true"
                className="grid size-7 shrink-0 place-items-center rounded-[8px] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.4),inset_0_0_0_1px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.12)]"
                style={{
                  backgroundImage:
                    insight.tone === "positive"
                      ? "linear-gradient(180deg, oklch(0.8 0.15 150), oklch(0.62 0.16 155))"
                      : insight.tone === "negative"
                        ? "linear-gradient(180deg, oklch(0.86 0.15 88), oklch(0.75 0.17 65))"
                        : "linear-gradient(180deg, oklch(0.74 0.15 295), oklch(0.56 0.22 290))",
                }}
              >
                <IconBulb size={16} stroke={2} />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] leading-5 font-medium">
                  {insight.title}
                </p>
                {insight.body ? (
                  <p className="mt-0.5 text-[13px] leading-5 text-muted-foreground">
                    {insight.body}
                  </p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div
        data-slot="spending-analysis-table"
        className="min-w-0 overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
      >
        <div className="flex items-baseline justify-between gap-3 px-5 pt-5 pb-3">
          <h3 className="text-[15px] leading-6 font-medium">
            Budget vs. actual
          </h3>
          <span className="text-[12px] text-muted-foreground">
            {period?.range ?? period?.label}
          </span>
        </div>
        <table className="w-full text-[13px] @max-xs/spend:[&_tr>:is(th,td)]:px-2">
          <caption className="sr-only">
            Spend by category against budget, {period?.range ?? period?.label}
          </caption>
          <thead>
            <tr className="border-y bg-muted/40 text-[12px] text-muted-foreground dark:bg-white/[0.02]">
              <th scope="col" className="w-full py-2 pr-3 pl-5 text-left font-normal @3xl/spend:w-auto">
                Category
              </th>
              <th scope="col" className="px-3 py-2 text-right font-normal">
                Actual
              </th>
              <th
                scope="col"
                className="hidden px-3 py-2 text-right font-normal @xl/spend:table-cell"
              >
                Budget
              </th>
              <th
                scope="col"
                className="hidden px-3 py-2 text-left font-normal @3xl/spend:table-cell"
              >
                Of budget
              </th>
              <th scope="col" className="py-2 pr-5 pl-3 text-right font-normal">
                Variance
              </th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => {
              const diff = c.actual - c.budget;
              const ratio = c.budget ? c.actual / c.budget : 0;
              const dim = hovered != null && hovered !== c.id;
              return (
                <tr
                  key={c.id}
                  tabIndex={0}
                  data-slot="spending-analysis-row"
                  data-active={hovered === c.id || undefined}
                  className={cn(
                    "border-b transition-[opacity,background-color] duration-200 outline-none last:border-b-0 focus-visible:bg-muted/60 data-[active]:bg-muted/50 dark:data-[active]:bg-white/[0.04]",
                    dim && "opacity-45",
                  )}
                  {...hover(c.id)}
                >
                  <th
                    scope="row"
                    className="max-w-0 py-3 pr-3 pl-5 text-left font-normal @3xl/spend:max-w-none"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="size-2.5 shrink-0 rounded-[3px]"
                        style={{ background: c.color }}
                      />
                      <span className="flex min-w-0 flex-col">
                        <span className="font-medium [overflow-wrap:anywhere]">{c.label}</span>
                        <span className="text-[12px] leading-4 text-muted-foreground [overflow-wrap:anywhere]">
                          {money.compact.format(c.monthlyBudget)}/mo
                          <span className="@max-xs/spend:sr-only"> plan</span>
                          {c.vendorCount > 0 && (
                            <span className="@max-md/spend:block">
                              <span className="@max-md/spend:hidden"> · </span>
                              {c.vendorCount} {c.vendorCount === 1 ? "vendor" : "vendors"}
                            </span>
                          )}
                        </span>
                      </span>
                    </span>
                  </th>
                  <td className="px-3 py-3 text-right font-medium whitespace-nowrap tabular-nums">
                    {money.exact.format(c.actual)}
                  </td>
                  <td className="hidden px-3 py-3 text-right text-muted-foreground tabular-nums @xl/spend:table-cell">
                    {money.exact.format(c.budget)}
                  </td>
                  <td className="hidden px-3 py-3 @3xl/spend:table-cell">
                    <span className="flex items-center gap-2.5">
                      <span
                        className="relative h-1.5 w-full max-w-40 rounded-full bg-muted dark:bg-white/[0.06]"
                        role="presentation"
                      >
                        <span
                          className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
                          style={{
                            width: `${Math.min(ratio, 1) * 100}%`,
                            background: c.color,
                          }}
                        />
                        {ratio > 1 ? (
                          <span
                            className="absolute inset-y-0 rounded-r-full bg-destructive"
                            style={{
                              left: `${(1 / ratio) * 100}%`,
                              right: 0,
                            }}
                          />
                        ) : null}
                      </span>
                      <span className="w-11 shrink-0 text-[12px] text-muted-foreground tabular-nums">
                        {percent.format(ratio)}
                      </span>
                    </span>
                  </td>
                  <td className="py-3 pr-5 pl-3 text-right">
                    <span className="inline-flex items-center justify-end gap-2">
                      <span
                        className={cn(
                          "hidden tabular-nums @md/spend:inline",
                          diff > 0
                            ? "text-destructive"
                            : diff < 0
                              ? "text-success"
                              : "text-muted-foreground",
                        )}
                      >
                        {diff === 0 ? "On plan" : money.signed.format(diff)}
                      </span>
                      <DeltaBadge
                        delta={c.budget ? diff / c.budget : 0}
                        invert
                        variant="soft"
                      />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t bg-muted/40 dark:bg-white/[0.02]">
              <th scope="row" className="py-3 pr-3 pl-5 text-left font-medium">
                Total
              </th>
              <td className="px-3 py-3 text-right font-medium whitespace-nowrap tabular-nums">
                {money.exact.format(total)}
              </td>
              <td className="hidden px-3 py-3 text-right text-muted-foreground tabular-nums @xl/spend:table-cell">
                {money.exact.format(budget)}
              </td>
              <td className="hidden px-3 py-3 text-[12px] text-muted-foreground tabular-nums @3xl/spend:table-cell">
                {percent.format(budget ? total / budget : 0)} of plan
              </td>
              <td className="py-3 pr-5 pl-3 text-right">
                <span className="inline-flex items-center justify-end gap-2">
                  <span
                    className={cn(
                      "hidden font-medium tabular-nums @md/spend:inline",
                      variance > 0 ? "text-destructive" : "text-success",
                    )}
                  >
                    {money.signed.format(variance)}
                  </span>
                  <DeltaBadge
                    delta={budget ? variance / budget : 0}
                    invert
                    variant="soft"
                  />
                </span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}

function SummaryStat({
  label,
  className,
  children,
}: {
  label: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const [value, ...rest] = React.Children.toArray(children);
  return (
    <div className={cn("flex min-w-0 flex-col gap-1 px-3 @sm/spend:px-5", className)}>
      <dt className="text-[12px] leading-4 text-muted-foreground">
        {label}
      </dt>
      <dd className="text-lg leading-7 font-medium tracking-tight tabular-nums @xs/spend:text-xl @3xl/spend:text-2xl @3xl/spend:leading-8">
        {value}
      </dd>
      {rest}
    </div>
  );
}

function SummaryHint({ children }: { children: React.ReactNode }) {
  return (
    <dd className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-[12px] leading-5 text-muted-foreground">
      {children}
    </dd>
  );
}

interface ResolvedCategory extends SpendingCategory {
  color: string;
  values: number[];
  actual: number;
  budget: number;
}

function TrendChart({
  months,
  categories,
  monthlyBudget,
  hovered,
  setHovered,
  money,
  height = 232,
}: {
  months: string[];
  categories: ResolvedCategory[];
  monthlyBudget: number;
  hovered: string | null;
  setHovered: (id: string | null) => void;
  money: { exact: Intl.NumberFormat; compact: Intl.NumberFormat };
  height?: number;
}) {
  const id = React.useId();
  const [active, setActive] = React.useState<number | null>(null);
  const [focused, setFocused] = React.useState(false);
  const n = months.length;
  const totals = months.map((_, i) =>
    sum(categories.map((c) => c.values[i] ?? 0)),
  );
  const scale = niceScale(Math.max(monthlyBudget, ...totals) * 1.02);
  const longestTick = scale.ticks
    .map((t) => money.compact.format(t))
    .reduce((a, b) => (b.length > a.length ? b : a), "");
  const current = active != null && active < n ? active : null;
  const move = (index: number) => setActive(Math.max(0, Math.min(n - 1, index)));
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
  const barWidth = n > 8 ? 22 : n > 4 ? 32 : 44;

  return (
    <div
      data-slot="spending-analysis-trend"
      className="flex min-w-0 flex-col gap-4 rounded-2xl border bg-card pb-4 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
    >
      <div className="px-5 pt-5">
        <h3 className="text-[15px] leading-6 font-medium">
          Monthly spend by category
        </h3>
        <p className="text-[13px] leading-5 text-muted-foreground">
          Hover a category to follow it across the page
        </p>
      </div>
      <ul
        data-slot="spending-analysis-legend"
        className="flex flex-wrap items-center gap-x-1 gap-y-1 px-4 text-[12px] leading-4 text-muted-foreground"
      >
        {categories.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              aria-pressed={hovered === c.id}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 transition-[opacity,color] duration-200 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                hovered != null && hovered !== c.id && "opacity-45",
                hovered === c.id && "text-foreground",
              )}
              onPointerEnter={() => setHovered(c.id)}
              onPointerLeave={() => setHovered(null)}
              onFocus={() => setHovered(c.id)}
              onBlur={() => setHovered(null)}
            >
              <span
                aria-hidden="true"
                className="size-2 rounded-[2px]"
                style={{ background: c.color }}
              />
              {c.label}
            </button>
          </li>
        ))}
        <li className="inline-flex items-center gap-1.5 px-1.5 py-1">
          <span
            aria-hidden="true"
            className="w-3 border-t border-dashed border-foreground/50"
          />
          Monthly plan
        </li>
      </ul>

      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 pr-5 pl-4">
        <div
          aria-hidden="true"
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
              {money.compact.format(tick)}
            </span>
          ))}
        </div>

        <div
          role="group"
          tabIndex={0}
          aria-roledescription="stacked bar chart"
          aria-label="Monthly spend by category. Use left and right arrows to read each month."
          aria-describedby={`${id}-live`}
          className="relative rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card"
          style={{ height }}
          onKeyDown={onKeyDown}
          onFocus={() => {
            setFocused(true);
            if (current == null && n) setActive(n - 1);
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
            {months.map((month, i) => {
              const isActive = current === i;
              return (
                <div
                  key={`${month}-${i}`}
                  className="relative flex h-full min-w-0 flex-1 items-end justify-center px-[3px]"
                  onPointerEnter={() => setActive(i)}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-y-0 left-1/2 w-[calc(100%-2px)] max-w-16 -translate-x-1/2 rounded-md bg-foreground/[0.04] opacity-0 transition-opacity duration-150 dark:bg-white/[0.05]",
                      isActive && "opacity-100",
                    )}
                  />
                  <div
                    className="relative flex w-full flex-col-reverse gap-[2px]"
                    style={{ maxWidth: barWidth }}
                  >
                    {categories.map((c) => {
                      const value = c.values[i] ?? 0;
                      const dim = hovered != null && hovered !== c.id;
                      return (
                        <span
                          key={c.id}
                          aria-hidden="true"
                          data-slot="spending-analysis-segment"
                          className={cn(
                            "block w-full origin-bottom rounded-[4px] transition-[opacity,height] duration-300 ease-out motion-reduce:transition-none",
                            dim && "opacity-25",
                          )}
                          style={{
                            height: `max(2px, calc(${(value / scale.max) * height}px - 2px))`,
                            background: c.color,
                          }}
                          onPointerEnter={() => setHovered(c.id)}
                          onPointerLeave={() => setHovered(null)}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-foreground/45"
            style={{ bottom: `${(monthlyBudget / scale.max) * 100}%` }}
          />

          {current != null ? (
            <div
              aria-hidden="true"
              data-slot="spending-analysis-tooltip"
              className="pointer-events-none absolute top-0 z-10 min-w-48 rounded-xl border bg-popover px-3 py-2.5 text-popover-foreground shadow-[0_8px_24px_-6px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.06)] dark:shadow-[0_8px_24px_-6px_rgb(0_0_0/0.6)]"
              style={
                current < n / 2
                  ? { left: `calc(${((current + 1) / n) * 100}% + 4px)` }
                  : { right: `calc(${(1 - current / n) * 100}% + 4px)` }
              }
            >
              <p className="mb-1.5 flex items-baseline justify-between gap-3 text-[12px] leading-4 font-medium">
                {months[current]}
                <span className="tabular-nums">
                  {money.exact.format(totals[current])}
                </span>
              </p>
              <ul className="flex flex-col gap-1">
                {[...categories].reverse().map((c) => (
                  <li
                    key={c.id}
                    className={cn(
                      "flex items-center gap-2 text-[12px] leading-4 transition-opacity duration-150",
                      hovered != null && hovered !== c.id && "opacity-45",
                    )}
                  >
                    <span
                      className="size-2 shrink-0 rounded-[2px]"
                      style={{ background: c.color }}
                    />
                    <span className="text-muted-foreground">{c.label}</span>
                    <span className="ml-auto pl-3 font-medium tabular-nums">
                      {money.exact.format(c.values[current] ?? 0)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 flex justify-between gap-3 border-t pt-2 text-[12px] leading-4 text-muted-foreground">
                vs. plan
                <span
                  className={cn(
                    "font-medium tabular-nums",
                    totals[current] > monthlyBudget
                      ? "text-destructive"
                      : "text-success",
                  )}
                >
                  {totals[current] > monthlyBudget ? "+" : "−"}
                  {money.exact.format(Math.abs(totals[current] - monthlyBudget))}
                </span>
              </p>
            </div>
          ) : null}
          <span id={`${id}-live`} aria-live="polite" className="sr-only">
            {focused && current != null
              ? `${months[current]}: ${money.exact.format(totals[current])}. ${categories
                  .map((c) => `${c.label} ${money.exact.format(c.values[current] ?? 0)}`)
                  .join(", ")}`
              : ""}
          </span>
        </div>

        <div aria-hidden="true" />
        <div
          aria-hidden="true"
          className="mt-2 flex text-[11px] leading-4 text-muted-foreground"
        >
          {months.map((month, i) => (
            <span
              key={`${month}-${i}`}
              className={cn(
                "min-w-0 flex-1 truncate text-center transition-colors duration-150",
                current === i && "text-foreground",
                n > 8 && i % 2 === 1 && "max-[480px]:invisible",
              )}
            >
              {month}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Sample data --------------------------------------------------------------- */

const contractors = [42000, 38500, 45200, 48000, 44100, 51300, 47600, 53200, 49400, 49000, 55000, 52000];
const software = [9600, 9800, 9900, 10100, 10200, 10300, 10450, 10500, 10550, 12270, 12400, 12500];
const rent = Array.from({ length: 12 }, () => 18500);
const marketing = [8000, 6500, 9000, 12000, 7500, 6000, 5500, 9500, 13000, 14000, 11000, 8500];
const travel = [3200, 4100, 2800, 5600, 6200, 3100, 2400, 1800, 3400, 4900, 7300, 5100];
const portion = (values: number[], share: number) =>
  values.map((v) => Math.round((v * share) / 10) * 10);

/** Fictional operating spend for Acme Studio, Dec 2025 – Nov 2026, for demos and tests. */
export const sampleSpendingAnalysis: SpendingAnalysisData = {
  title: "Spending analysis",
  scope: "Operating spend, excluding payroll",
  currency: "USD",
  months: ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"],
  categories: [
    { id: "contractors", label: "Contractors", monthly: contractors, monthlyBudget: 50000 },
    { id: "software", label: "Software", monthly: software, monthlyBudget: 11000 },
    { id: "office", label: "Rent & office", monthly: rent, monthlyBudget: 18500 },
    { id: "marketing", label: "Marketing", monthly: marketing, monthlyBudget: 10000 },
    { id: "travel", label: "Travel", monthly: travel, monthlyBudget: 4500 },
  ],
  vendors: [
    { id: "halden", name: "Halden & Co.", initials: "HC", categoryId: "contractors", monthly: portion(contractors, 0.45) },
    { id: "rivet", name: "Rivet Motion", categoryId: "contractors", monthly: portion(contractors, 0.3) },
    { id: "foundry", name: "Foundry Lofts", categoryId: "office", monthly: portion(rent, 0.875) },
    { id: "linkedin", name: "LinkedIn Ads", initials: "in", categoryId: "marketing", monthly: portion(marketing, 0.45) },
    {
      id: "figma",
      name: "Figma",
      initials: "F",
      categoryId: "software",
      monthly: [2480, 2480, 2480, 2480, 2480, 2480, 2480, 2480, 2480, 4370, 4370, 4370],
    },
    { id: "navan", name: "Navan", categoryId: "travel", monthly: portion(travel, 0.7) },
    { id: "adobe", name: "Adobe", initials: "A", categoryId: "software", monthly: Array.from({ length: 12 }, () => 1850) },
    { id: "notion", name: "Notion", initials: "N", categoryId: "software", monthly: Array.from({ length: 12 }, () => 960) },
  ],
  periods: [
    { id: "3m", label: "3 months", months: 3, range: "Sep – Nov 2026" },
    { id: "6m", label: "6 months", months: 6, range: "Jun – Nov 2026" },
    { id: "12m", label: "12 months", months: 12, range: "Dec 2025 – Nov 2026" },
  ],
  defaultPeriod: "3m",
  insights: [
    {
      id: "figma",
      period: "3m",
      categoryId: "software",
      tone: "negative",
      title: "Software spend rose 18% after the Figma seat expansion",
      body: "Figma went from 12 to 21 editor seats in September, adding $1,890 a month. Software now runs 13% over plan.",
    },
    {
      id: "offsite",
      period: "3m",
      categoryId: "travel",
      tone: "negative",
      title: "The Lisbon offsite drove travel 28% over budget",
      body: "October alone accounts for $2,800 of the $3,800 overspend. Spend is back near plan in November.",
    },
    {
      id: "rivet",
      period: "6m",
      categoryId: "contractors",
      tone: "negative",
      title: "Contractors are 2% over budget for the half",
      body: "Rivet Motion’s launch sprint made October the costliest month of the year at $55,000.",
    },
    {
      id: "travel-under",
      period: "6m",
      categoryId: "travel",
      tone: "positive",
      title: "Travel stays $2,100 under plan despite the offsite",
      body: "A quiet summer of mostly remote client work left room for October’s team trip.",
    },
    {
      id: "year",
      period: "12m",
      tone: "positive",
      title: "Operating spend finished 3.7% under budget",
      body: "$1.09M against a $1.13M plan, a saving of $41,730.",
    },
    {
      id: "year-contractors",
      period: "12m",
      categoryId: "contractors",
      tone: "positive",
      title: "Contractors account for most of the savings",
      body: "Bringing two roles in-house in Q1 kept contractor spend $24,700 below plan.",
    },
  ],
};
