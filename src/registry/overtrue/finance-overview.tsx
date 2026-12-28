"use client";

import * as React from "react";
import {
  IconAlertTriangle,
  IconBriefcase,
  IconBuildingSkyscraper,
  IconCalendar,
  IconCheck,
  IconChevronRight,
  IconClockDollar,
  IconCode,
  IconCopy,
  IconDots,
  IconDownload,
  IconFileText,
  IconPlane,
  IconReceipt,
  IconRefresh,
  IconScale,
  IconSpeakerphone,
  IconUsers,
  IconWallet,
} from "@tabler/icons-react";

import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCopyFeedback } from "./use-copy";
import { NumberTicker } from "./number-ticker";
import { KpiTile, KpiTileGroup } from "./kpi-tile";
import { PairedBarChart, type PairedBarDatum } from "./paired-bar-chart";
import { SegmentedControl } from "./segmented-control";
import { StatusBadge } from "./status-badge";
import { CategoryTicks } from "./category-ticks";

export interface FinanceSpendCategory {
  id: string;
  label: string;
  amount: number;
  /** Any CSS color. Defaults to the chart palette in order. */
  color?: string;
}

export interface FinancePeriod {
  id: string;
  /** Segment label, e.g. "Month". */
  label: string;
  /** The covered dates, e.g. "Nov 1 – 30, 2026". */
  range: string;
  /** Line under the greeting, e.g. "Here’s how cash moved in November." */
  subtitle: string;
  /** KPI label for spending in this period, e.g. "Monthly expenses". */
  expensesLabel: string;
  /** Money received in the period. */
  inflow: number;
  /** Money spent in the period. */
  expenses: number;
  /** Planned spending for the period. */
  plannedExpenses?: number;
  /** The same figures for the previous period of equal length, for the deltas. */
  previous?: { inflow?: number; expenses?: number };
  /** Change in available funds over the period, as a fraction. */
  fundsChange?: number;
  /** Change in pending receivables over the period, as a fraction. */
  receivablesChange?: number;
  /** Paired inflow and outflow bars. Values use the keys `inflow` and `outflow`. */
  cashFlow: PairedBarDatum[];
  /** Expenses by category. Amounts sum to `expenses`. */
  spending: FinanceSpendCategory[];
}

export type FinanceTransactionStatus =
  | "received"
  | "completed"
  | "pending"
  | "failed";

export type FinanceTransactionKind =
  | "client"
  | "software"
  | "payroll"
  | "marketing"
  | "office"
  | "travel"
  | "contractor";

export interface FinanceTransaction {
  id: string;
  description: string;
  /** Secondary line, e.g. an invoice number. */
  reference?: string;
  kind: FinanceTransactionKind;
  category: string;
  /** Display date, e.g. "Dec 6". */
  date: string;
  /** Signed amount: positive money in, negative money out. */
  amount: number;
  status: FinanceTransactionStatus;
}

export interface FinanceOverviewData {
  /** Page title, e.g. "Good morning, Maya". */
  greeting: string;
  currency?: string;
  /** Cash across all accounts today. */
  availableFunds: number;
  /** Number of accounts behind `availableFunds`. */
  accounts?: number;
  /** Open invoices not yet paid. */
  pendingReceivables: number;
  receivablesNote?: string;
  periods: FinancePeriod[];
  defaultPeriod?: string;
  transactions: FinanceTransaction[];
}

export type FinanceTransactionAction =
  | "details"
  | "receipt"
  | "copy"
  | "mark-received"
  | "retry";

export interface FinanceOverviewProps
  extends Omit<React.ComponentProps<"section">, "title"> {
  data: FinanceOverviewData;
  /** Controlled period id. */
  period?: string;
  onPeriodChange?: (id: string) => void;
  /** Called by the "Export report" button with the current period. */
  onExport?: (period: FinancePeriod) => void;
  /** Called when a row action is chosen. Status changes are also applied locally. */
  onTransactionAction?: (
    action: FinanceTransactionAction,
    transaction: FinanceTransaction,
  ) => void;
  /** Shows a "View spending details" button under the breakdown. */
  onViewSpending?: () => void;
  /** Rows shown in the activity table. Defaults to 6. */
  activityLimit?: number;
  locale?: string;
}

const PALETTE = [
  "var(--color-chart-1)",
  "var(--color-chart-4)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-5)",
  "color-mix(in oklab, var(--color-muted-foreground) 45%, transparent)",
];

/** Icon tile gradients, matched to KpiTile tones so the page reads as one set. */
const KIND: Record<
  FinanceTransactionKind,
  { icon: React.ElementType; from: string; to: string }
> = {
  client: { icon: IconBriefcase, from: "oklch(0.74 0.14 248)", to: "oklch(0.58 0.2 260)" },
  software: { icon: IconCode, from: "oklch(0.74 0.15 295)", to: "oklch(0.56 0.22 290)" },
  payroll: { icon: IconUsers, from: "oklch(0.8 0.12 195)", to: "oklch(0.64 0.13 210)" },
  marketing: { icon: IconSpeakerphone, from: "oklch(0.88 0.18 128)", to: "oklch(0.72 0.19 140)" },
  office: { icon: IconBuildingSkyscraper, from: "oklch(0.86 0.15 88)", to: "oklch(0.75 0.17 65)" },
  travel: { icon: IconPlane, from: "oklch(0.76 0.15 12)", to: "oklch(0.6 0.21 15)" },
  contractor: { icon: IconFileText, from: "oklch(0.74 0.14 248)", to: "oklch(0.58 0.2 260)" },
};

const STATUS: Record<
  FinanceTransactionStatus,
  { label: string; variant: "success" | "info" | "warning" | "error" }
> = {
  received: { label: "Received", variant: "success" },
  completed: { label: "Completed", variant: "info" },
  pending: { label: "Pending", variant: "warning" },
  failed: { label: "Failed", variant: "error" },
};

/** A finance dashboard: greeting and period switch, four KPIs, cash position, spending breakdown and recent activity. */
export function FinanceOverview({
  data,
  period: periodProp,
  onPeriodChange,
  onExport,
  onTransactionAction,
  onViewSpending,
  activityLimit = 6,
  locale = "en-US",
  className,
  ...props
}: FinanceOverviewProps) {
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
    const headline = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: "compact",
      maximumSignificantDigits: 3,
    });
    return { exact, compact, headline };
  }, [currency, locale]);
  const signed = (value: number, compact = false) =>
    `${value > 0 ? "+" : value < 0 ? "−" : ""}${(compact ? money.compact : money.exact).format(Math.abs(value))}`;

  const [periodState, setPeriodState] = React.useState(
    data.defaultPeriod ?? data.periods[0]?.id,
  );
  const periodId = periodProp ?? periodState;
  const period =
    data.periods.find((p) => p.id === periodId) ?? data.periods[0];
  const selectPeriod = (next: string) => {
    setPeriodState(next);
    onPeriodChange?.(next);
  };

  const net = period.inflow - period.expenses;
  const prevNet =
    period.previous?.inflow != null && period.previous?.expenses != null
      ? period.previous.inflow - period.previous.expenses
      : null;
  const expensesChange = period.previous?.expenses
    ? (period.expenses - period.previous.expenses) / period.previous.expenses
    : undefined;

  const series = React.useMemo(
    () => [
      { key: "inflow", label: "Cash in", color: "var(--color-chart-1)" },
      { key: "outflow", label: "Cash out" },
    ],
    [],
  );

  return (
    <section
      data-slot="finance-overview"
      aria-label={`${data.greeting}. Finance overview, ${period.range}`}
      className={cn(
        "@container/finance flex min-w-0 flex-col gap-4 text-foreground",
        className,
      )}
      {...props}
    >
      <header
        data-slot="finance-overview-header"
        className="flex flex-col gap-3 @3xl/finance:flex-row @3xl/finance:items-end @3xl/finance:justify-between"
      >
        <div className="min-w-0">
          <h2 className="text-xl leading-7 font-medium tracking-tight">
            {data.greeting}
          </h2>
          <p className="mt-0.5 text-[13px] leading-5 text-muted-foreground">
            {period.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            aria-label="Reporting period"
            options={data.periods.map((p) => ({ value: p.id, label: p.label }))}
            value={period.id}
            onValueChange={selectPeriod}
          />
          <span
            data-slot="finance-overview-range"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border bg-card px-3 text-[13px] whitespace-nowrap text-muted-foreground tabular-nums"
          >
            <IconCalendar aria-hidden="true" size={15} stroke={1.75} />
            {period.range}
          </span>
          <button
            type="button"
            data-slot="finance-overview-export"
            onClick={() => onExport?.(period)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-foreground px-3.5 text-[13px] font-medium whitespace-nowrap text-background shadow-[0_1px_2px_rgb(0_0_0/0.12)] transition-opacity duration-150 outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <IconDownload aria-hidden="true" size={15} stroke={1.75} />
            Export report
          </button>
        </div>
      </header>

      <KpiTileGroup data-slot="finance-overview-kpis">
        <KpiTile
          label="Available funds"
          value={money.exact.format(data.availableFunds)}
          icon={<IconWallet stroke={2} />}
          tone="blue"
          change={period.fundsChange}
          note={
            data.accounts
              ? `Across ${data.accounts} accounts`
              : "Across all accounts"
          }
        />
        <KpiTile
          label={period.expensesLabel}
          value={
            <NumberTicker
              value={period.expenses}
              format="currency"
              currency={currency}
              locale={locale}
              formatOptions={{ maximumFractionDigits: 0 }}
              duration={360}
            />
          }
          icon={<IconReceipt stroke={2} />}
          tone="amber"
          change={expensesChange}
          invert
          note={
            period.plannedExpenses
              ? `${Math.round((period.expenses / period.plannedExpenses) * 100)}% of planned spending`
              : undefined
          }
        />
        <KpiTile
          label="Net cash position"
          value={
            <NumberTicker
              value={Math.abs(net)}
              prefix={net > 0 ? "+" : net < 0 ? "−" : ""}
              format="currency"
              currency={currency}
              locale={locale}
              formatOptions={{ maximumFractionDigits: 0 }}
              duration={360}
            />
          }
          icon={<IconScale stroke={2} />}
          tone="teal"
          delta={prevNet != null ? signed(net - prevNet, true) : undefined}
          sentiment={
            prevNet == null
              ? undefined
              : net - prevNet >= 0
                ? "positive"
                : "negative"
          }
          note="Cash in minus expenses"
        />
        <KpiTile
          label="Pending receivables"
          value={money.exact.format(data.pendingReceivables)}
          icon={<IconClockDollar stroke={2} />}
          tone="lime"
          change={period.receivablesChange}
          sentiment="neutral"
          note={data.receivablesNote}
        />
      </KpiTileGroup>

      <div className="grid gap-4 @4xl/finance:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <PairedBarChart
          title="Cash position"
          description={`Money in and out, ${period.range}`}
          data={period.cashFlow}
          series={series}
          height={296}
          valueFormatter={(v) => money.compact.format(v)}
          actions={
            <dl className="hidden items-center gap-4 text-right @xl/finance:flex">
              <div>
                <dt className="text-[12px] leading-4 text-muted-foreground">
                  In
                </dt>
                <dd className="text-[13px] leading-5 font-medium tabular-nums">
                  {money.headline.format(period.inflow)}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] leading-4 text-muted-foreground">
                  Out
                </dt>
                <dd className="text-[13px] leading-5 font-medium tabular-nums">
                  {money.headline.format(period.expenses)}
                </dd>
              </div>
            </dl>
          }
        />
        <SpendingBreakdown
          period={period}
          money={money}
          onViewSpending={onViewSpending}
        />
      </div>

      <ActivityTable
        transactions={data.transactions.slice(0, activityLimit)}
        signed={signed}
        onAction={onTransactionAction}
      />
    </section>
  );
}

function SpendingBreakdown({
  period,
  money,
  onViewSpending,
}: {
  period: FinancePeriod;
  onViewSpending?: () => void;
  money: { exact: Intl.NumberFormat; compact: Intl.NumberFormat };
}) {
  const items = period.spending.map((c, i) => ({
    id: c.id,
    label: c.label,
    value: c.amount,
    color: c.color ?? PALETTE[i % PALETTE.length],
  }));
  return (
    <CategoryTicks
      data-slot="finance-overview-spending"
      title="Spending breakdown"
      description={`Where the money went, ${period.range}`}
      items={items}
      total={money.exact.format(period.expenses)}
      totalLabel="Total spending"
      valueFormatter={(v) => money.exact.format(v)}
      footer={
        onViewSpending ? (
          <button
            type="button"
            onClick={onViewSpending}
            className="inline-flex h-9 w-full items-center justify-center gap-1 rounded-xl border bg-card text-[13px] font-medium transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            View spending details
            <IconChevronRight aria-hidden="true" size={15} stroke={1.75} />
          </button>
        ) : null
      }
    />
  );
}

function ActivityTable({
  transactions,
  signed,
  onAction,
}: {
  transactions: FinanceTransaction[];
  signed: (value: number) => string;
  onAction?: (
    action: FinanceTransactionAction,
    transaction: FinanceTransaction,
  ) => void;
}) {
  const [statuses, setStatuses] = React.useState<
    Record<string, FinanceTransactionStatus>
  >({});
  const { copy, result } = useCopyFeedback();

  const act = (action: FinanceTransactionAction, t: FinanceTransaction) => {
    if (action === "mark-received")
      setStatuses((s) => ({ ...s, [t.id]: "received" }));
    if (action === "retry") setStatuses((s) => ({ ...s, [t.id]: "pending" }));
    if (action === "copy") void copy(t.reference ?? t.id, t.id);
    onAction?.(action, { ...t, status: statuses[t.id] ?? t.status });
  };

  return (
    <div
      data-slot="finance-overview-activity"
      className="min-w-0 overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
    >
      <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-4">
        <div className="min-w-0">
          <h3 className="text-[15px] leading-6 font-medium">
            Recent financial activity
          </h3>
          <p className="text-[13px] leading-5 text-muted-foreground">
            The latest money in and out across every account
          </p>
        </div>
      </div>
      <table className="w-full text-[13px]">
        <caption className="sr-only">Recent financial activity</caption>
        <thead>
          <tr className="border-y bg-muted/40 text-[12px] text-muted-foreground dark:bg-white/[0.02]">
            <th
              scope="col"
              className="w-full py-2 pr-3 pl-5 text-left font-normal @3xl/finance:w-auto"
            >
              Description
            </th>
            <th
              scope="col"
              className="hidden px-3 py-2 text-left font-normal @3xl/finance:table-cell"
            >
              Category
            </th>
            <th
              scope="col"
              className="hidden px-3 py-2 text-left font-normal @xl/finance:table-cell"
            >
              Date
            </th>
            <th scope="col" className="px-3 py-2 text-right font-normal">
              Amount
            </th>
            <th
              scope="col"
              className="hidden px-3 py-2 text-left font-normal @lg/finance:table-cell"
            >
              Status
            </th>
            <th scope="col" className="py-2 pr-5 pl-1 text-right font-normal">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => {
            const status = statuses[t.id] ?? t.status;
            const kind = KIND[t.kind] ?? KIND.client;
            const Icon = kind.icon;
            const meta = STATUS[status];
            const feedback = result?.key === t.id ? (result.ok ? "Copied" : "Copy failed") : "";
            return (
              <tr
                key={t.id}
                data-slot="finance-overview-transaction"
                data-status={status}
                className="border-b transition-colors duration-150 last:border-b-0 hover:bg-muted/40 dark:hover:bg-white/[0.02]"
              >
                <th
                  scope="row"
                  className="max-w-0 py-3 pr-3 pl-5 text-left font-normal @3xl/finance:max-w-none"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center rounded-[9px] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.4),inset_0_0_0_1px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.12)] [&_svg]:drop-shadow-[0_1px_0_rgb(0_0_0/0.12)]"
                      style={{
                        backgroundImage: `linear-gradient(180deg, ${kind.from}, ${kind.to})`,
                      }}
                    >
                      <Icon size={16} stroke={2} />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-medium">
                        {t.description}
                      </span>
                      <span className="truncate text-[12px] text-muted-foreground">
                        <span role="status" className={feedback === "Copy failed" ? "text-destructive" : undefined}>
                          {feedback}
                        </span>
                        {!feedback && (
                          <>
                            <span className="@xl/finance:hidden">{t.date} · </span>
                            {t.reference ?? t.category}
                          </>
                        )}
                      </span>
                    </span>
                  </span>
                </th>
                <td className="hidden px-3 py-3 text-muted-foreground @3xl/finance:table-cell">
                  {t.category}
                </td>
                <td className="hidden px-3 py-3 whitespace-nowrap text-muted-foreground tabular-nums @xl/finance:table-cell">
                  {t.date}
                </td>
                <td
                  className={cn(
                    "px-3 py-3 text-right font-medium whitespace-nowrap tabular-nums",
                    t.amount >= 0 ? "text-success" : "text-destructive",
                    status === "failed" && "line-through decoration-1 opacity-60",
                  )}
                >
                  {signed(t.amount)}
                </td>
                <td className="hidden px-3 py-3 @lg/finance:table-cell">
                  <StatusBadge variant={meta.variant}>{meta.label}</StatusBadge>
                </td>
                <td className="py-3 pr-5 pl-1 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label={`Actions for ${t.description}`}
                        className="inline-grid size-8 place-items-center rounded-lg border bg-card text-muted-foreground transition-colors duration-150 outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-muted data-[state=open]:text-foreground"
                      >
                        <IconDots aria-hidden="true" size={16} stroke={1.75} />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="min-w-44 rounded-xl p-1 shadow-[0_8px_24px_-6px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.06)] dark:shadow-[0_8px_24px_-6px_rgb(0_0_0/0.6)]"
                    >
                      <MenuItem
                        icon={IconFileText}
                        onSelect={() => act("details", t)}
                      >
                        View details
                      </MenuItem>
                      <MenuItem
                        icon={IconDownload}
                        onSelect={() => act("receipt", t)}
                      >
                        {t.amount >= 0 ? "Download invoice" : "Download receipt"}
                      </MenuItem>
                      <MenuItem
                        icon={feedback === "Copied" ? IconCheck : IconCopy}
                        onSelect={() => act("copy", t)}
                      >
                        {feedback || "Copy reference"}
                      </MenuItem>
                      {status === "pending" || status === "failed" ? (
                        <DropdownMenuSeparator className="my-1" />
                      ) : null}
                      {status === "pending" && t.amount > 0 ? (
                        <MenuItem
                          icon={IconCheck}
                          onSelect={() => act("mark-received", t)}
                        >
                          Mark as received
                        </MenuItem>
                      ) : null}
                      {status === "failed" ? (
                        <MenuItem
                          icon={IconRefresh}
                          onSelect={() => act("retry", t)}
                        >
                          Retry payment
                        </MenuItem>
                      ) : null}
                      {status === "pending" && t.amount < 0 ? (
                        <MenuItem
                          icon={IconAlertTriangle}
                          onSelect={() => act("details", t)}
                        >
                          Review approval
                        </MenuItem>
                      ) : null}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function MenuItem({
  icon: Icon,
  children,
  onSelect,
}: {
  icon: React.ElementType;
  children: React.ReactNode;
  onSelect: () => void;
}) {
  return (
    <DropdownMenuItem
      onSelect={onSelect}
      className="gap-2 rounded-lg px-2 py-1.5 text-[13px]"
    >
      <Icon
        aria-hidden="true"
        size={15}
        stroke={1.75}
        className="text-muted-foreground"
      />
      {children}
    </DropdownMenuItem>
  );
}

/* Sample data --------------------------------------------------------------- */

/** Splits `total` across `weights` in whole tens, so the parts always add back up to `total`. */
function distribute(total: number, weights: number[]) {
  const sum = weights.reduce((a, b) => a + b, 0);
  const parts = weights.map((w) => Math.floor((total * w) / sum / 10) * 10);
  const rest = total - parts.reduce((a, b) => a + b, 0);
  const largest = weights.indexOf(Math.max(...weights));
  parts[largest] += rest;
  return parts;
}

const sumRange = (values: number[], from: number, to: number) =>
  values.slice(from, to).reduce((a, b) => a + b, 0);

// November 2026, day by day (the 1st is a Sunday): client payments land on weekdays,
// rent goes out on the 1st and payroll on the 13th and the 30th.
const novemberIn = distribute(
  196400,
  [0, 3, 1.5, 6, 2, 1, 0, 0, 2, 8, 1.5, 4, 2, 0, 0, 2.5, 6, 1, 3, 2, 0, 0, 1.5, 7, 2, 0.5, 1, 0, 0, 5],
);
const novemberOut = distribute(
  171250,
  [11, 2.2, 1.6, 2.4, 1.8, 1.5, 0.3, 0.2, 1.9, 2.6, 1.4, 2.1, 23, 0.3, 0.2, 1.7, 2.8, 1.5, 2, 1.6, 0.3, 0.2, 1.9, 2.2, 1.3, 0.4, 0.9, 0.2, 0.2, 24],
);

// Each month split into four stretches: 1–7, 8–14, 15–21 and 22 to month end.
const MONTHS = [
  { label: "Dec", days: 31, year: 2025, inflow: 214000, outflow: 182400 },
  { label: "Jan", days: 31, year: 2026, inflow: 151800, outflow: 158300 },
  { label: "Feb", days: 28, year: 2026, inflow: 168300, outflow: 163900 },
  { label: "Mar", days: 31, year: 2026, inflow: 189500, outflow: 176200 },
  { label: "Apr", days: 30, year: 2026, inflow: 176200, outflow: 167800 },
  { label: "May", days: 31, year: 2026, inflow: 193400, outflow: 171600 },
  { label: "Jun", days: 30, year: 2026, inflow: 172600, outflow: 168400 },
  { label: "Jul", days: 31, year: 2026, inflow: 190100, outflow: 174900 },
  { label: "Aug", days: 31, year: 2026, inflow: 179200, outflow: 170400 },
  { label: "Sep", days: 30, year: 2026, inflow: 192300, outflow: 168900 },
  { label: "Oct", days: 31, year: 2026, inflow: 160200, outflow: 172450 },
  { label: "Nov", days: 30, year: 2026, inflow: 196400, outflow: 171250 },
];
const IN_SHAPES = [
  [0.22, 0.31, 0.19, 0.28],
  [0.3, 0.18, 0.29, 0.23],
  [0.19, 0.27, 0.24, 0.3],
  [0.26, 0.21, 0.31, 0.22],
];
const OUT_SHAPES = [
  [0.28, 0.17, 0.3, 0.25],
  [0.25, 0.19, 0.28, 0.28],
];

function monthWeeks(index: number): PairedBarDatum[] {
  const m = MONTHS[index];
  const cuts = [0, 7, 14, 21, m.days];
  const isNovember = index === MONTHS.length - 1;
  const inflow = isNovember
    ? cuts.slice(0, 4).map((c, i) => sumRange(novemberIn, c, cuts[i + 1]))
    : distribute(m.inflow, IN_SHAPES[index % IN_SHAPES.length]);
  const outflow = isNovember
    ? cuts.slice(0, 4).map((c, i) => sumRange(novemberOut, c, cuts[i + 1]))
    : distribute(m.outflow, OUT_SHAPES[index % OUT_SHAPES.length]);
  return cuts.slice(0, 4).map((c, i) => ({
    label: `${m.label} ${c + 1}–${cuts[i + 1]}`,
    group: m.label,
    values: { inflow: inflow[i], outflow: outflow[i] },
  }));
}

/** Fictional finances for Acme Studio, a product design studio, as of Dec 7, 2026. */
export const sampleFinanceOverview: FinanceOverviewData = {
  greeting: "Good morning, Maya",
  currency: "USD",
  availableFunds: 412800,
  accounts: 4,
  pendingReceivables: 64300,
  receivablesNote: "7 invoices due within 30 days",
  defaultPeriod: "month",
  periods: [
    {
      id: "month",
      label: "Month",
      range: "Nov 1 – 30, 2026",
      subtitle: "Here’s how Acme Studio’s cash moved in November.",
      expensesLabel: "Monthly expenses",
      inflow: 196400,
      expenses: 171250,
      plannedExpenses: 176000,
      previous: { inflow: 160200, expenses: 172450 },
      fundsChange: 0.097,
      receivablesChange: -0.082,
      cashFlow: novemberIn.map((value, day) => ({
        label: `Nov ${day + 1}`,
        group: ["Nov 1–7", "Nov 8–14", "Nov 15–21", "Nov 22–30"][
          Math.min(3, Math.floor(day / 7))
        ],
        values: { inflow: value, outflow: novemberOut[day] },
      })),
      spending: [
        { id: "payroll", label: "Payroll", amount: 74650 },
        { id: "contractors", label: "Contractors", amount: 52000 },
        { id: "office", label: "Rent & office", amount: 18500 },
        { id: "software", label: "Software", amount: 12500 },
        { id: "marketing", label: "Marketing", amount: 8500 },
        { id: "travel", label: "Travel", amount: 5100 },
      ],
    },
    {
      id: "quarter",
      label: "Quarter",
      range: "Sep 1 – Nov 30, 2026",
      subtitle: "Here’s Acme Studio’s cash over the last three months.",
      expensesLabel: "Quarterly expenses",
      inflow: 548900,
      expenses: 512600,
      plannedExpenses: 528000,
      previous: { inflow: 541900, expenses: 513700 },
      fundsChange: 0.131,
      receivablesChange: 0.046,
      cashFlow: [9, 10, 11].flatMap(monthWeeks),
      spending: [
        { id: "payroll", label: "Payroll", amount: 213130 },
        { id: "contractors", label: "Contractors", amount: 156000 },
        { id: "office", label: "Rent & office", amount: 55500 },
        { id: "software", label: "Software", amount: 37170 },
        { id: "marketing", label: "Marketing", amount: 33500 },
        { id: "travel", label: "Travel", amount: 17300 },
      ],
    },
    {
      id: "year",
      label: "Year",
      range: "Dec 2025 – Nov 2026",
      subtitle: "Here’s Acme Studio’s cash over the last twelve months.",
      expensesLabel: "Annual expenses",
      inflow: 2184000,
      expenses: 2046500,
      plannedExpenses: 2112000,
      previous: { inflow: 2021900, expenses: 1923700 },
      fundsChange: 0.565,
      receivablesChange: 0.121,
      cashFlow: MONTHS.flatMap((_, i) => monthWeeks(i)),
      spending: [
        { id: "payroll", label: "Payroll", amount: 960230 },
        { id: "contractors", label: "Contractors", amount: 575300 },
        { id: "office", label: "Rent & office", amount: 222000 },
        { id: "software", label: "Software", amount: 128570 },
        { id: "marketing", label: "Marketing", amount: 110500 },
        { id: "travel", label: "Travel", amount: 49900 },
      ],
    },
  ],
  transactions: [
    {
      id: "tx-1048",
      description: "Northwind",
      reference: "Invoice #1048 · Rebrand milestone 2",
      kind: "client",
      category: "Client revenue",
      date: "Dec 6",
      amount: 42000,
      status: "received",
    },
    {
      id: "tx-figma",
      description: "Figma",
      reference: "Organization plan · 21 seats",
      kind: "software",
      category: "Software",
      date: "Dec 5",
      amount: -4370,
      status: "completed",
    },
    {
      id: "tx-1051",
      description: "Halcyon Health",
      reference: "Invoice #1051 · Due Dec 12",
      kind: "client",
      category: "Client revenue",
      date: "Dec 4",
      amount: 18500,
      status: "pending",
    },
    {
      id: "tx-linkedin",
      description: "LinkedIn Ads",
      reference: "Studio hiring campaign",
      kind: "marketing",
      category: "Marketing",
      date: "Dec 3",
      amount: -3825,
      status: "completed",
    },
    {
      id: "tx-1038",
      description: "Brightline Co.",
      reference: "Invoice #1038 · Card declined",
      kind: "client",
      category: "Client revenue",
      date: "Dec 2",
      amount: 9600,
      status: "failed",
    },
    {
      id: "tx-rent",
      description: "Foundry Lofts",
      reference: "December rent",
      kind: "office",
      category: "Rent & office",
      date: "Dec 1",
      amount: -16190,
      status: "completed",
    },
    {
      id: "tx-payroll",
      description: "Payroll",
      reference: "Nov 16 – 30 · 14 people",
      kind: "payroll",
      category: "Payroll",
      date: "Nov 30",
      amount: -37330,
      status: "completed",
    },
  ],
};
