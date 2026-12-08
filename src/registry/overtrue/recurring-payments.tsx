"use client";

import * as React from "react";
import {
  IconArrowBackUp,
  IconArrowUpRight,
  IconCalendarDue,
  IconCheck,
  IconPigMoney,
  IconPlayerPause,
  IconPlayerPlay,
  IconReceipt,
  IconRepeat,
  IconSparkles,
  IconX,
} from "@tabler/icons-react";

import { cn } from "@/lib/utils";
import { FilterTabs } from "./filter-tabs";
import { KpiTile, KpiTileGroup } from "./kpi-tile";
import { NumberTicker } from "./number-ticker";

export type RecurringCadence = "monthly" | "annual";

export type RecurringStatus = "active" | "paused" | "price-change";

export type RecurringTone =
  | "blue"
  | "violet"
  | "teal"
  | "amber"
  | "rose"
  | "lime"
  | "slate";

export interface RecurringPayment {
  id: string;
  /** Vendor or payee, e.g. "Figma". */
  vendor: string;
  /** Up to two letters for the tile. Derived from `vendor` when omitted. */
  initials?: string;
  /** Gradient of the vendor tile. */
  tone?: RecurringTone;
  category: string;
  cadence: RecurringCadence;
  /** Charged per cycle, in whole currency units. */
  amount: number;
  /** Next charge date, ISO `YYYY-MM-DD`. */
  nextCharge: string;
  status: RecurringStatus;
  /** The amount before a price change, for `status: "price-change"`. */
  previousAmount?: number;
  /** Short context under the vendor, e.g. "12 editor seats". */
  detail?: string;
}

export interface RecurringSavingsOpportunity {
  id: string;
  /** The payment this opportunity applies to. */
  paymentId: string;
  title: string;
  description?: string;
  /** Saving per month in whole currency units. */
  monthlySaving: number;
  /** Label of the apply button. Defaults to "Apply". */
  actionLabel?: string;
}

export interface RecurringPaymentsData {
  title: string;
  description?: string;
  /** ISO currency code. Defaults to USD. */
  currency?: string;
  /** First day of the upcoming strip, ISO `YYYY-MM-DD`. */
  today: string;
  payments: RecurringPayment[];
  savings?: RecurringSavingsOpportunity[];
}

export interface RecurringPaymentsProps
  extends Omit<React.ComponentProps<"section">, "title"> {
  data: RecurringPaymentsData;
  /** Days shown in the upcoming strip. Defaults to 14. */
  days?: number;
  /** Controls placed in the header, such as an add button. */
  actions?: React.ReactNode;
  locale?: string;
  /** Called after a payment is paused or resumed. */
  onStatusChange?: (payment: RecurringPayment, status: RecurringStatus) => void;
  /** Called after a savings opportunity is applied or undone. */
  onSavingsChange?: (opportunity: RecurringSavingsOpportunity, applied: boolean) => void;
}

const TONES: Record<RecurringTone, [string, string]> = {
  blue: ["oklch(0.74 0.14 248)", "oklch(0.58 0.2 260)"],
  violet: ["oklch(0.74 0.15 295)", "oklch(0.56 0.22 290)"],
  teal: ["oklch(0.8 0.12 195)", "oklch(0.64 0.13 210)"],
  amber: ["oklch(0.86 0.15 88)", "oklch(0.75 0.17 65)"],
  rose: ["oklch(0.76 0.15 12)", "oklch(0.6 0.21 15)"],
  lime: ["oklch(0.88 0.18 128)", "oklch(0.72 0.19 140)"],
  slate: ["oklch(0.7 0.02 260)", "oklch(0.5 0.03 260)"],
};

type CadenceFilter = "all" | "monthly" | "annual" | "paused";

const DAY_MS = 86_400_000;

function parseDay(iso: string) {
  return Date.parse(`${iso}T00:00:00Z`);
}

function toIso(ms: number) {
  return new Date(ms).toISOString().slice(0, 10);
}

function initialsOf(payment: RecurringPayment) {
  if (payment.initials) return payment.initials.slice(0, 2);
  const words = payment.vendor.split(/\s+/).filter(Boolean);
  return (
    words.length > 1 ? words[0][0] + words[1][0] : payment.vendor[0]
  ).toUpperCase();
}

/** Monthly equivalent of one payment; paused payments count as zero. */
function monthlyOf(payment: RecurringPayment) {
  if (payment.status === "paused") return 0;
  return payment.cadence === "annual" ? payment.amount / 12 : payment.amount;
}

/** Subscriptions and recurring bills: run-rate totals, a two-week charge strip, the list and savings found. */
export function RecurringPayments({
  data,
  days = 14,
  actions,
  locale = "en-US",
  onStatusChange,
  onSavingsChange,
  className,
  ...props
}: RecurringPaymentsProps) {
  const currency = data.currency ?? "USD";
  const [statusOverrides, setStatusOverrides] = React.useState<
    Record<string, RecurringStatus>
  >({});
  const [applied, setApplied] = React.useState<Record<string, boolean>>({});
  const [day, setDay] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<CadenceFilter>("all");

  const fmt = React.useMemo(() => {
    const money = new Intl.NumberFormat(locale, {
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
    const date = new Intl.DateTimeFormat(locale, {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
    const dateYear = new Intl.DateTimeFormat(locale, {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
    const weekday = new Intl.DateTimeFormat(locale, {
      weekday: "short",
      timeZone: "UTC",
    });
    const longDate = new Intl.DateTimeFormat(locale, {
      weekday: "long",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    });
    return { money, compact, date, dateYear, weekday, longDate };
  }, [currency, locale]);

  // Apply local pauses and accepted savings on top of the data.
  const payments = React.useMemo(() => {
    const savingsByPayment = new Map<string, number>();
    for (const s of data.savings ?? []) {
      if (applied[s.id])
        savingsByPayment.set(
          s.paymentId,
          (savingsByPayment.get(s.paymentId) ?? 0) + s.monthlySaving,
        );
    }
    return data.payments.map((p) => {
      const saving = savingsByPayment.get(p.id) ?? 0;
      return {
        ...p,
        status: statusOverrides[p.id] ?? p.status,
        amount: Math.max(0, p.amount - (p.cadence === "annual" ? saving * 12 : saving)),
      };
    });
  }, [data.payments, data.savings, statusOverrides, applied]);

  const monthly = payments.reduce((sum, p) => sum + monthlyOf(p), 0);
  const activeCount = payments.filter((p) => p.status !== "paused").length;
  const pausedCount = payments.length - activeCount;

  const start = parseDay(data.today);
  const end = start + (days - 1) * DAY_MS;
  const strip = React.useMemo(
    () =>
      Array.from({ length: days }, (_, i) => {
        const iso = toIso(start + i * DAY_MS);
        const charges = payments.filter((p) => p.nextCharge === iso);
        const due = charges
          .filter((p) => p.status !== "paused")
          .reduce((sum, p) => sum + p.amount, 0);
        return { iso, charges, due };
      }),
    [days, payments, start],
  );
  const dueSoon = strip.reduce((sum, d) => sum + d.due, 0);
  const dueSoonCount = strip.reduce(
    (n, d) => n + d.charges.filter((p) => p.status !== "paused").length,
    0,
  );

  const savings = data.savings ?? [];
  const openSavings = savings
    .filter((s) => !applied[s.id])
    .reduce((sum, s) => sum + s.monthlySaving, 0);
  const savedSoFar = savings
    .filter((s) => applied[s.id])
    .reduce((sum, s) => sum + s.monthlySaving, 0);

  const counts = {
    all: payments.length,
    monthly: payments.filter((p) => p.cadence === "monthly").length,
    annual: payments.filter((p) => p.cadence === "annual").length,
    paused: pausedCount,
  };

  const visible = payments
    .filter((p) =>
      filter === "all"
        ? true
        : filter === "paused"
          ? p.status === "paused"
          : p.cadence === filter,
    )
    .filter((p) => (day ? p.nextCharge === day : true))
    .sort((a, b) => parseDay(a.nextCharge) - parseDay(b.nextCharge));

  const toggleStatus = (payment: RecurringPayment) => {
    const original = data.payments.find((p) => p.id === payment.id);
    const next: RecurringStatus =
      payment.status === "paused"
        ? original && original.status !== "paused"
          ? original.status
          : "active"
        : "paused";
    setStatusOverrides((current) => ({ ...current, [payment.id]: next }));
    onStatusChange?.(payment, next);
  };

  const toggleSaving = (opportunity: RecurringSavingsOpportunity) => {
    const next = !applied[opportunity.id];
    setApplied((current) => ({ ...current, [opportunity.id]: next }));
    onSavingsChange?.(opportunity, next);
  };

  const ticker = (value: number) => (
    <NumberTicker
      value={value}
      format="currency"
      currency={currency}
      locale={locale}
      formatOptions={{ style: "currency", currency, maximumFractionDigits: 0 }}
    />
  );

  return (
    <section
      data-slot="recurring-payments"
      aria-label={data.title}
      className={cn(
        "@container/rp flex min-w-0 flex-col gap-4 text-foreground",
        className,
      )}
      {...props}
    >
      <header
        data-slot="recurring-payments-header"
        className="flex flex-wrap items-end justify-between gap-3"
      >
        <div className="min-w-0">
          <h2 className="text-lg font-medium tracking-tight">{data.title}</h2>
          {data.description ? (
            <p className="text-[13px] text-muted-foreground">{data.description}</p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </header>

      <KpiTileGroup aria-label="Recurring totals">
        <KpiTile
          label="Monthly recurring"
          icon={<IconRepeat stroke={2} />}
          tone="blue"
          value={ticker(monthly)}
          note={`${activeCount} active · ${pausedCount} paused`}
        />
        <KpiTile
          label="Annualised"
          icon={<IconReceipt stroke={2} />}
          tone="violet"
          value={ticker(monthly * 12)}
          note="Monthly run-rate × 12"
        />
        <KpiTile
          label={`Due in ${days} days`}
          icon={<IconCalendarDue stroke={2} />}
          tone="amber"
          value={ticker(dueSoon)}
          note={`${dueSoonCount} ${dueSoonCount === 1 ? "charge" : "charges"} · ${fmt.date.format(start)} – ${fmt.date.format(end)}`}
        />
        <KpiTile
          label="Savings found"
          icon={<IconPigMoney stroke={2} />}
          tone="lime"
          value={ticker(openSavings)}
          note={
            savedSoFar > 0
              ? `Per month · ${fmt.money.format(savedSoFar)} applied`
              : `Per month · ${fmt.money.format(openSavings * 12)} a year`
          }
        />
      </KpiTileGroup>

      <div
        data-slot="recurring-payments-upcoming"
        className="flex min-w-0 flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div className="min-w-0">
            <h3 className="text-[15px] font-medium">Upcoming {days} days</h3>
            <p className="text-[13px] text-muted-foreground">
              Pick a day to see what charges on it.
            </p>
          </div>
          <p className="text-[13px] text-muted-foreground tabular-nums">
            <span className="font-medium text-foreground">
              {fmt.money.format(dueSoon)}
            </span>{" "}
            due across {dueSoonCount} {dueSoonCount === 1 ? "charge" : "charges"}
          </p>
        </div>
        <div
          role="group"
          aria-label={`Charges in the next ${days} days`}
          className="-mx-5 overflow-x-auto px-5 pb-1 [scrollbar-width:thin]"
        >
          <div
            className="grid min-w-[44rem] gap-1.5"
            style={{ gridTemplateColumns: `repeat(${days}, minmax(0, 1fr))` }}
          >
            {strip.map((d, i) => {
              const selected = day === d.iso;
              const has = d.charges.length > 0;
              const weekend = [0, 6].includes(new Date(parseDay(d.iso)).getUTCDay());
              const label = `${fmt.longDate.format(parseDay(d.iso))}: ${
                has
                  ? d.charges
                      .map(
                        (p) =>
                          `${p.vendor} ${fmt.money.format(p.amount)}${p.status === "paused" ? " (paused)" : ""}`,
                      )
                      .join(", ")
                  : "no charges"
              }`;
              return (
                <button
                  key={d.iso}
                  type="button"
                  data-slot="recurring-payments-day"
                  disabled={!has}
                  aria-pressed={has ? selected : undefined}
                  aria-label={label}
                  title={has ? label : undefined}
                  onClick={() => setDay(selected ? null : d.iso)}
                  className={cn(
                    "group/day relative flex min-h-[104px] flex-col items-center gap-1 rounded-xl border border-transparent px-1 pt-2.5 pb-2 text-center outline-none transition-[background-color,border-color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                    has
                      ? "cursor-pointer bg-muted/50 hover:bg-muted dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                      : "cursor-default",
                    weekend && !has && "opacity-60",
                    selected &&
                      "border-foreground/80 bg-card shadow-[0_1px_2px_rgb(0_0_0/0.08)] hover:bg-card dark:bg-white/[0.08] dark:hover:bg-white/[0.08]",
                  )}
                >
                  <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                    {fmt.weekday.format(parseDay(d.iso))}
                  </span>
                  <span
                    className={cn(
                      "grid size-7 place-items-center rounded-full text-[14px] font-medium tabular-nums",
                      i === 0 && "bg-foreground text-background",
                    )}
                  >
                    {new Date(parseDay(d.iso)).getUTCDate()}
                  </span>
                  <span className="flex h-2 items-center gap-0.5" aria-hidden="true">
                    {d.charges.slice(0, 3).map((p) => (
                      <span
                        key={p.id}
                        className={cn(
                          "size-1.5 rounded-full",
                          p.status === "paused" &&
                            "ring-1 ring-muted-foreground/60 ring-inset",
                        )}
                        style={
                          p.status === "paused"
                            ? undefined
                            : { background: TONES[p.tone ?? "slate"][1] }
                        }
                      />
                    ))}
                  </span>
                  {d.due > 0 ? (
                    <span className="mt-auto rounded-md bg-card px-1.5 py-0.5 text-[11px] font-medium tabular-nums shadow-[0_0_0_1px_var(--color-border)] group-aria-pressed/day:bg-foreground group-aria-pressed/day:text-background group-aria-pressed/day:shadow-none dark:bg-white/[0.06]">
                      {d.due >= 1000 ? fmt.compact.format(d.due) : fmt.money.format(d.due)}
                    </span>
                  ) : has ? (
                    <span className="mt-auto text-[11px] text-muted-foreground">
                      Paused
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid min-w-0 gap-4 @5xl/rp:grid-cols-[minmax(0,1fr)_20rem]">
        <div
          data-slot="recurring-payments-list"
          className="@container/list flex min-w-0 flex-col rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 pb-4">
            <div className="min-w-0">
              <h3 className="text-[15px] font-medium">Subscriptions & bills</h3>
              <p className="text-[13px] text-muted-foreground" aria-live="polite">
                {day ? (
                  <>
                    Charging on {fmt.longDate.format(parseDay(day))}
                    <button
                      type="button"
                      onClick={() => setDay(null)}
                      className="ms-2 inline-flex h-5 items-center gap-1 rounded-full bg-muted px-2 align-[1px] text-[12px] text-foreground outline-none hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Clear
                      <IconX aria-hidden="true" size={12} stroke={2} />
                    </button>
                  </>
                ) : (
                  `${visible.length} recurring ${visible.length === 1 ? "item" : "items"}, by next charge`
                )}
              </p>
            </div>
            <FilterTabs
              label="Filter recurring payments"
              value={filter}
              onValueChange={setFilter}
              items={[
                { value: "all", label: "All", count: counts.all },
                { value: "monthly", label: "Monthly", count: counts.monthly },
                { value: "annual", label: "Annual", count: counts.annual },
                { value: "paused", label: "Paused", count: counts.paused },
              ]}
            />
          </div>
          <div className="min-w-0 overflow-x-auto">
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr className="border-y bg-muted/40 text-[12px] text-muted-foreground dark:bg-white/[0.02]">
                  <th scope="col" className="w-full py-2 ps-5 pe-3 text-start font-normal">
                    Vendor
                  </th>
                  <th scope="col" className="hidden px-3 py-2 text-start font-normal @4xl/list:table-cell">
                    Category
                  </th>
                  <th scope="col" className="hidden px-3 py-2 text-start font-normal @xl/list:table-cell">
                    Cadence
                  </th>
                  <th scope="col" className="hidden px-3 py-2 text-start font-normal @lg/list:table-cell">
                    Next charge
                  </th>
                  <th scope="col" className="px-3 py-2 text-end font-normal">
                    Amount
                  </th>
                  <th scope="col" className="hidden px-3 py-2 text-start font-normal @2xl/list:table-cell">
                    Status
                  </th>
                  <th scope="col" className="py-2 ps-3 pe-5 text-end font-normal">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((p) => (
                  <PaymentRow
                    key={p.id}
                    payment={p}
                    fmt={fmt}
                    today={start}
                    onToggle={() => toggleStatus(p)}
                  />
                ))}
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-[13px] text-muted-foreground">
                      Nothing matches this filter.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>

        {savings.length > 0 ? (
          <aside
            data-slot="recurring-payments-savings"
            aria-label="Savings opportunities"
            className="flex min-w-0 flex-col gap-4 self-start rounded-2xl border bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-[9px] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.4),inset_0_0_0_1px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.12)]"
                style={{ backgroundImage: `linear-gradient(180deg, ${TONES.lime[0]}, ${TONES.lime[1]})` }}
              >
                <IconSparkles size={16} stroke={2} />
              </span>
              <div className="min-w-0">
                <h3 className="text-[15px] font-medium">Savings opportunities</h3>
                <p className="text-[13px] text-muted-foreground" aria-live="polite">
                  {openSavings > 0 ? (
                    <>
                      Save{" "}
                      <span className="font-medium text-success tabular-nums">
                        {fmt.money.format(openSavings)}/mo
                      </span>{" "}
                      on unused seats and idle resources.
                    </>
                  ) : (
                    "All caught up. Every suggestion is applied."
                  )}
                </p>
              </div>
            </div>
            <ul className="flex flex-col gap-2">
              {savings.map((s) => {
                const isApplied = Boolean(applied[s.id]);
                const payment = payments.find((p) => p.id === s.paymentId);
                return (
                  <li
                    key={s.id}
                    data-slot="recurring-payments-saving"
                    data-applied={isApplied || undefined}
                    className={cn(
                      "flex flex-col gap-2.5 rounded-xl border bg-muted/40 p-3.5 transition-colors duration-200 dark:bg-white/[0.02]",
                      isApplied && "border-success/25 bg-success/[0.06] dark:bg-success/[0.06]",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium">{s.title}</p>
                        {s.description ? (
                          <p className="mt-0.5 text-[12px] leading-[18px] text-muted-foreground">
                            {s.description}
                          </p>
                        ) : null}
                      </div>
                      <span className="shrink-0 text-[13px] font-medium text-success tabular-nums">
                        −{fmt.money.format(s.monthlySaving)}
                        <span className="font-normal text-muted-foreground">/mo</span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[12px] text-muted-foreground">
                        {payment ? payment.vendor : null}
                        {isApplied ? " · applied" : null}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSaving(s)}
                        className={cn(
                          "inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[12px] font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring",
                          isApplied
                            ? "bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                            : "border-transparent bg-foreground text-background hover:bg-foreground/90",
                        )}
                      >
                        {isApplied ? (
                          <>
                            <IconArrowBackUp aria-hidden="true" size={13} stroke={2} />
                            Undo
                          </>
                        ) : (
                          <>
                            <IconCheck aria-hidden="true" size={13} stroke={2.25} />
                            {s.actionLabel ?? "Apply"}
                          </>
                        )}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </aside>
        ) : null}
      </div>
    </section>
  );
}

function PaymentRow({
  payment: p,
  fmt,
  today,
  onToggle,
}: {
  payment: RecurringPayment;
  fmt: {
    money: Intl.NumberFormat;
    date: Intl.DateTimeFormat;
    dateYear: Intl.DateTimeFormat;
  };
  today: number;
  onToggle: () => void;
}) {
  const [from, to] = TONES[p.tone ?? "slate"];
  const paused = p.status === "paused";
  const next = parseDay(p.nextCharge);
  const inDays = Math.round((next - today) / DAY_MS);
  const sameYear = new Date(next).getUTCFullYear() === new Date(today).getUTCFullYear();
  const nextLabel = (sameYear ? fmt.date : fmt.dateYear).format(next);
  const rise =
    p.status === "price-change" && p.previousAmount
      ? (p.amount - p.previousAmount) / p.previousAmount
      : null;
  const per = p.cadence === "annual" ? "/yr" : "/mo";

  return (
    <tr
      data-slot="recurring-payments-row"
      data-status={p.status}
      className="group/row border-b transition-colors duration-150 last:border-b-0 hover:bg-muted/40 dark:hover:bg-white/[0.02]"
    >
      <td className="max-w-0 py-3 ps-5 pe-3">
        <div className={cn("flex min-w-0 items-center gap-3", paused && "opacity-60")}>
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-[9px] text-[11px] font-semibold tracking-tight text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),inset_0_0_0_1px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.12)] [text-shadow:0_1px_0_rgb(0_0_0/0.12)]"
            style={{ backgroundImage: `linear-gradient(180deg, ${from}, ${to})` }}
          >
            {initialsOf(p)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium">{p.vendor}</p>
            <p className="truncate text-[12px] text-muted-foreground">
              <span className="@4xl/list:hidden">{p.category}</span>
              <span className="hidden @4xl/list:inline">{p.detail ?? p.category}</span>
              <span className="@lg/list:hidden"> · {nextLabel}</span>
            </p>
          </div>
        </div>
      </td>
      <td className="hidden px-3 py-3 text-muted-foreground @4xl/list:table-cell">
        {p.category}
      </td>
      <td className="hidden px-3 py-3 @xl/list:table-cell">
        <span className="inline-flex items-center rounded-md border px-1.5 py-px text-[12px] text-muted-foreground">
          {p.cadence === "annual" ? "Annual" : "Monthly"}
        </span>
      </td>
      <td className="hidden px-3 py-3 whitespace-nowrap tabular-nums @lg/list:table-cell">
        <span className={cn(paused && "text-muted-foreground line-through decoration-muted-foreground/50")}>
          {nextLabel}
        </span>
        {!paused && inDays >= 0 && inDays <= 13 ? (
          <span className="ms-1.5 text-[12px] text-muted-foreground">
            {inDays === 0 ? "today" : inDays === 1 ? "tomorrow" : `in ${inDays}d`}
          </span>
        ) : null}
      </td>
      <td className="px-3 py-3 text-end whitespace-nowrap tabular-nums">
        <span className={cn("font-medium", paused && "text-muted-foreground")}>
          {fmt.money.format(p.amount)}
        </span>
        <span className="text-[12px] text-muted-foreground">{per}</span>
        {rise !== null && p.previousAmount ? (
          <span className="block text-[11px] text-muted-foreground">
            was {fmt.money.format(p.previousAmount)}
          </span>
        ) : null}
      </td>
      <td className="hidden px-3 py-3 @2xl/list:table-cell">
        <StatusPill status={p.status} rise={rise} />
      </td>
      <td className="py-3 ps-3 pe-5 text-end">
        <button
          type="button"
          onClick={onToggle}
          aria-label={`${paused ? "Resume" : "Pause"} ${p.vendor}`}
          className="inline-flex h-7 items-center gap-1 rounded-lg border bg-card px-2 text-[12px] font-medium text-muted-foreground outline-none transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring @md/list:px-2.5"
        >
          {paused ? (
            <IconPlayerPlay aria-hidden="true" size={13} stroke={2} />
          ) : (
            <IconPlayerPause aria-hidden="true" size={13} stroke={2} />
          )}
          <span className="hidden @md/list:inline">{paused ? "Resume" : "Pause"}</span>
        </button>
      </td>
    </tr>
  );
}

function StatusPill({
  status,
  rise,
}: {
  status: RecurringStatus;
  rise: number | null;
}) {
  if (status === "paused")
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2 py-0.5 text-[12px] font-medium whitespace-nowrap text-muted-foreground">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-muted-foreground/60" />
        Paused
      </span>
    );
  if (status === "price-change")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-warning/10 px-2 py-0.5 text-[12px] font-medium whitespace-nowrap text-warning">
        <IconArrowUpRight aria-hidden="true" size={13} stroke={2} />
        Price change
        {rise !== null ? (
          <span className="tabular-nums">+{Math.round(rise * 100)}%</span>
        ) : null}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2 py-0.5 text-[12px] font-medium whitespace-nowrap text-success">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
      Active
    </span>
  );
}

/* Sample data --------------------------------------------------------------- */

/**
 * Fictional subscriptions and bills for Acme Studio, a product design studio.
 * Active monthly run-rate is $10,274: $9,835 billed monthly plus $439 a month of
 * annual plans ($5,268 a year). Loom and Maze are paused and count as zero.
 */
export const sampleRecurringPayments: RecurringPaymentsData = {
  title: "Recurring payments",
  description: "Acme Studio's subscriptions and bills, by next charge.",
  currency: "USD",
  today: "2026-12-07",
  payments: [
    { id: "aws", vendor: "Amazon Web Services", initials: "AW", tone: "amber", category: "Infrastructure", cadence: "monthly", amount: 1240, nextCharge: "2026-12-08", status: "active", detail: "Usage-based, last 3-month average" },
    { id: "figma", vendor: "Figma", tone: "violet", category: "Design tools", cadence: "monthly", amount: 540, nextCharge: "2026-12-09", status: "active", detail: "12 editor seats × $45" },
    { id: "vercel", vendor: "Vercel", tone: "slate", category: "Infrastructure", cadence: "monthly", amount: 120, nextCharge: "2026-12-10", status: "active", detail: "Pro, 6 members × $20" },
    { id: "maze", vendor: "Maze", tone: "rose", category: "Research", cadence: "monthly", amount: 99, nextCharge: "2026-12-11", status: "paused", detail: "Paused between studies" },
    { id: "linear", vendor: "Linear", tone: "blue", category: "Productivity", cadence: "monthly", amount: 160, previousAmount: 128, nextCharge: "2026-12-12", status: "price-change", detail: "16 seats, now $10 per seat" },
    { id: "loom", vendor: "Loom", tone: "blue", category: "Communication", cadence: "monthly", amount: 75, nextCharge: "2026-12-14", status: "paused", detail: "Business, 5 creators" },
    { id: "slack", vendor: "Slack", tone: "rose", category: "Communication", cadence: "monthly", amount: 210, nextCharge: "2026-12-15", status: "active", detail: "Pro, 14 members × $15" },
    { id: "framer", vendor: "Framer", tone: "teal", category: "Design tools", cadence: "annual", amount: 1200, nextCharge: "2026-12-16", status: "active", detail: "Studio site plan" },
    { id: "notion", vendor: "Notion", tone: "slate", category: "Productivity", cadence: "monthly", amount: 240, nextCharge: "2026-12-18", status: "active", detail: "Plus, 16 members × $15" },
    { id: "fiber", vendor: "Sonic Fiber", initials: "SF", tone: "lime", category: "Utilities", cadence: "monthly", amount: 189, nextCharge: "2026-12-20", status: "active", detail: "Studio internet, 10 Gbps" },
    { id: "lease", vendor: "Mission Street Studio", initials: "MS", tone: "amber", category: "Facilities", cadence: "monthly", amount: 6800, nextCharge: "2027-01-01", status: "active", detail: "Office lease" },
    { id: "workspace", vendor: "Google Workspace", initials: "GW", tone: "teal", category: "Communication", cadence: "monthly", amount: 336, nextCharge: "2027-01-01", status: "active", detail: "14 users × $24" },
    { id: "adobe", vendor: "Adobe Creative Cloud", initials: "AC", tone: "rose", category: "Design tools", cadence: "annual", amount: 3588, nextCharge: "2027-03-14", status: "active", detail: "5 All Apps seats" },
    { id: "1password", vendor: "1Password", initials: "1P", tone: "blue", category: "Security", cadence: "annual", amount: 480, nextCharge: "2027-06-02", status: "active", detail: "Teams, 16 members" },
  ],
  savings: [
    {
      id: "figma-seats",
      paymentId: "figma",
      title: "3 Figma seats unused for 60 days",
      description: "Downgrade them to viewers before the Dec 9 charge.",
      monthlySaving: 135,
      actionLabel: "Remove seats",
    },
    {
      id: "aws-staging",
      paymentId: "aws",
      title: "Idle staging instances",
      description: "4 instances averaged under 2% CPU this month.",
      monthlySaving: 180,
      actionLabel: "Stop instances",
    },
    {
      id: "vercel-members",
      paymentId: "vercel",
      title: "2 former contractors on Vercel",
      description: "No deploys since September.",
      monthlySaving: 40,
      actionLabel: "Remove",
    },
  ],
};
