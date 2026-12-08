"use client";

import * as React from "react";
import {
  IconBuildingSkyscraper,
  IconCalendarEvent,
  IconCircleCheck,
  IconDeviceDesktop,
  IconPigMoney,
  IconPlus,
  IconReceiptTax,
  IconRepeat,
  IconTarget,
  IconUserPlus,
  IconX,
} from "@tabler/icons-react";

import { cn } from "@/lib/utils";
import { KpiTile, KpiTileGroup } from "./kpi-tile";
import { NumberTicker } from "./number-ticker";
import { RadialGauge } from "./radial-gauge";
import { Sparkline } from "./sparkline";

export type GoalTone = "blue" | "violet" | "teal" | "amber" | "rose" | "lime";

const TONES: Record<GoalTone, { from: string; to: string; solid: string }> = {
  blue: { from: "oklch(0.74 0.14 248)", to: "oklch(0.58 0.2 260)", solid: "oklch(0.64 0.17 255)" },
  violet: { from: "oklch(0.74 0.15 295)", to: "oklch(0.56 0.22 290)", solid: "oklch(0.64 0.19 292)" },
  teal: { from: "oklch(0.8 0.12 195)", to: "oklch(0.64 0.13 210)", solid: "oklch(0.7 0.12 200)" },
  amber: { from: "oklch(0.86 0.15 88)", to: "oklch(0.75 0.17 65)", solid: "oklch(0.78 0.16 72)" },
  rose: { from: "oklch(0.76 0.15 12)", to: "oklch(0.6 0.21 15)", solid: "oklch(0.67 0.19 14)" },
  lime: { from: "oklch(0.88 0.18 128)", to: "oklch(0.72 0.19 140)", solid: "oklch(0.76 0.18 135)" },
};
const TONE_ORDER: GoalTone[] = ["blue", "violet", "teal", "amber", "rose", "lime"];

export interface FinancialGoal {
  id: string;
  name: string;
  /** One line of context, e.g. what the fund is for. */
  description?: string;
  icon?: React.ReactNode;
  tone?: GoalTone;
  /** Saved so far, in whole currency units. */
  saved: number;
  target: number;
  /** Month the goal should be reached by, as "YYYY-MM" or an ISO date. */
  targetDate: string;
  /** The planned monthly contribution. Drives the projection. */
  monthlyContribution: number;
  /** Contributions per month, oldest first, ending with the current month. */
  history?: number[];
}

export interface GoalProgressData {
  title?: string;
  /** "Today" for projections, as "YYYY-MM" or an ISO date. */
  asOf: string;
  /** ISO currency code. Defaults to USD. */
  currency?: string;
  goals: FinancialGoal[];
}

export interface GoalProgressProps extends Omit<React.ComponentProps<"section">, "title"> {
  data: GoalProgressData;
  locale?: string;
  /** Called after a contribution is added. The block also applies it to local state. */
  onContribute?: (goalId: string, amount: number) => void;
  /** Hide the summary tiles above the goals. */
  hideSummary?: boolean;
}

export type GoalStatus = "funded" | "on-track" | "behind";

export interface GoalProjection {
  status: GoalStatus;
  /** Months between the projected completion and the target date. Negative is early. */
  monthsLate: number;
  /** Month index (year * 12 + month) of the projected completion. */
  projected: number;
  /** Contribution per month that would reach the target on time. */
  needed: number;
}

/** Parses "YYYY-MM" or "YYYY-MM-DD" into a month index without touching time zones. */
function monthIndex(value: string) {
  const [year, month] = value.split("-").map(Number);
  return year * 12 + (month - 1);
}

/** Projects completion from the saved amount, the target and the monthly contribution. */
export function projectGoal(goal: FinancialGoal, asOf: string): GoalProjection {
  const now = monthIndex(asOf);
  const due = monthIndex(goal.targetDate);
  const remaining = goal.target - goal.saved;
  if (remaining <= 0) return { status: "funded", monthsLate: 0, projected: now, needed: 0 };
  const months =
    goal.monthlyContribution > 0 ? Math.ceil(remaining / goal.monthlyContribution) : Infinity;
  const projected = now + months;
  const monthsLate = projected - due;
  const needed = remaining / Math.max(1, due - now);
  return { status: monthsLate > 0 ? "behind" : "on-track", monthsLate, projected, needed };
}

/** Savings goals with progress rings, projected completion, contribution history and a quick contribution action. */
export function GoalProgress({
  data,
  locale = "en-US",
  onContribute,
  hideSummary = false,
  className,
  ...props
}: GoalProgressProps) {
  const currency = data.currency ?? "USD";
  const money = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }),
    [locale, currency],
  );
  const month = React.useMemo(() => {
    const format = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" });
    return (index: number) =>
      Number.isFinite(index)
        ? format.format(new Date(Date.UTC(Math.floor(index / 12), index % 12, 1)))
        : "never";
  }, [locale]);

  // Contributions added here, by goal id.
  const [added, setAdded] = React.useState<Record<string, number>>({});
  const goals = data.goals.map((goal, index) => {
    const extra = added[goal.id] ?? 0;
    const history = goal.history?.length
      ? [...goal.history.slice(0, -1), goal.history[goal.history.length - 1] + extra]
      : undefined;
    const next = { ...goal, saved: goal.saved + extra, history };
    return {
      goal: next,
      tone: TONES[goal.tone ?? TONE_ORDER[index % TONE_ORDER.length]],
      projection: projectGoal(next, data.asOf),
    };
  });

  const totalSaved = goals.reduce((sum, { goal }) => sum + goal.saved, 0);
  const totalTarget = goals.reduce((sum, { goal }) => sum + goal.target, 0);
  const onTrack = goals.filter(({ projection }) => projection.status !== "behind").length;
  const monthly = goals.reduce((sum, { goal }) => sum + goal.monthlyContribution, 0);

  const contribute = (id: string, amount: number) => {
    setAdded((current) => ({ ...current, [id]: (current[id] ?? 0) + amount }));
    onContribute?.(id, amount);
  };

  return (
    <section
      data-slot="goal-progress"
      aria-label={data.title ?? "Financial goals"}
      className={cn("@container/goals flex min-w-0 flex-col gap-4 text-foreground", className)}
      {...props}
    >
      {!hideSummary && (
        <KpiTileGroup data-slot="goal-progress-summary">
          <KpiTile
            label="Total saved"
            tone="teal"
            icon={<IconPigMoney stroke={1.75} />}
            value={
              <NumberTicker
                value={totalSaved}
                format="currency"
                currency={currency}
                locale={locale}
                formatOptions={{ maximumFractionDigits: 0 }}
              />
            }
            delta={`${Math.round((totalSaved / (totalTarget || 1)) * 100)}%`}
            sentiment="positive"
            note="of the combined target"
          />
          <KpiTile
            label="Total target"
            tone="blue"
            icon={<IconTarget stroke={1.75} />}
            value={money.format(totalTarget)}
            note={`${money.format(Math.max(0, totalTarget - totalSaved))} still to save`}
          />
          <KpiTile
            label="Goals on track"
            tone="lime"
            icon={<IconCircleCheck stroke={1.75} />}
            value={
              <>
                {onTrack}
                <span className="text-muted-foreground"> of {goals.length}</span>
              </>
            }
            delta={goals.length - onTrack > 0 ? `${goals.length - onTrack} behind` : "All on track"}
            sentiment={goals.length - onTrack > 0 ? "neutral" : "positive"}
            note="at the planned contributions"
          />
          <KpiTile
            label="Monthly contributions"
            tone="violet"
            icon={<IconRepeat stroke={1.75} />}
            value={money.format(monthly)}
            note={`Across ${goals.length} goals`}
          />
        </KpiTileGroup>
      )}

      <ul data-slot="goal-progress-list" className="grid gap-4 @2xl/goals:grid-cols-2">
        {goals.map(({ goal, tone, projection }) => (
          <GoalCard
            key={goal.id}
            goal={goal}
            tone={tone}
            projection={projection}
            money={money}
            month={month}
            locale={locale}
            currency={currency}
            onContribute={(amount) => contribute(goal.id, amount)}
          />
        ))}
      </ul>
    </section>
  );
}

function GoalCard({
  goal,
  tone,
  projection,
  money,
  month,
  locale,
  currency,
  onContribute,
}: {
  goal: FinancialGoal;
  tone: { from: string; to: string; solid: string };
  projection: GoalProjection;
  money: Intl.NumberFormat;
  month: (index: number) => string;
  locale: string;
  currency: string;
  onContribute: (amount: number) => void;
}) {
  const [adding, setAdding] = React.useState(false);
  const [draft, setDraft] = React.useState(String(goal.monthlyContribution));
  const [flash, setFlash] = React.useState<{ key: number; amount: number } | null>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const headingId = React.useId();

  React.useEffect(() => {
    if (adding) {
      input.current?.focus();
      input.current?.select();
    }
  }, [adding]);

  React.useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(null), 1600);
    return () => window.clearTimeout(timer);
  }, [flash]);

  const close = () => {
    setAdding(false);
    requestAnimationFrame(() => trigger.current?.focus());
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const amount = Math.round(Number(draft));
    if (!Number.isFinite(amount) || amount <= 0) return;
    onContribute(amount);
    setFlash({ key: Date.now(), amount });
    close();
  };

  const fraction = goal.target > 0 ? Math.min(1, goal.saved / goal.target) : 0;
  const due = monthIndex(goal.targetDate);
  const history = goal.history ?? [];
  const thisMonth = history[history.length - 1];
  const funded = projection.status === "funded";
  const behind = projection.status === "behind";

  return (
    <li
      data-slot="goal-progress-card"
      data-status={projection.status}
      aria-labelledby={headingId}
      className="@container/goal flex min-w-0 flex-col rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
    >
      <header className="flex items-start gap-3 px-5 pt-5">
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-[9px] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.4),inset_0_0_0_1px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.12)] [&_svg]:size-4 [&_svg]:drop-shadow-[0_1px_0_rgb(0_0_0/0.12)]"
          style={{ backgroundImage: `linear-gradient(180deg, ${tone.from}, ${tone.to})` }}
        >
          {goal.icon ?? <span className="text-[12px] font-semibold">{goal.name.slice(0, 1)}</span>}
        </span>
        <div className="min-w-0 flex-1">
          <h3 id={headingId} className="truncate text-[15px] leading-5 font-medium">
            {goal.name}
          </h3>
          <p className="truncate text-[13px] text-muted-foreground">
            {goal.description ?? `Target ${month(due)}`}
          </p>
        </div>
        <span
          data-slot="goal-progress-status"
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-medium",
            behind ? "bg-warning/10 text-warning" : "bg-success/10 text-success",
          )}
        >
          {funded ? "Funded" : behind ? `${projection.monthsLate} mo behind` : "On track"}
        </span>
      </header>

      <div className="flex items-center gap-4 p-5 @sm/goal:gap-5">
        <RadialGauge
          value={fraction * 100}
          sweep={360}
          size={100}
          thickness={10}
          animate
          color={funded ? "var(--color-success)" : tone.solid}
          aria-label={`${goal.name}: ${Math.round(fraction * 100)}% saved`}
        >
          <span className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[20px] leading-6 font-medium tracking-tight tabular-nums">
              {Math.round(fraction * 100)}%
            </span>
            <span className="text-[11px] text-muted-foreground">saved</span>
          </span>
        </RadialGauge>

        <dl className="grid min-w-0 flex-1 grid-cols-2 gap-x-3 gap-y-3.5">
          <div className="relative col-span-2 flex min-w-0 flex-col gap-0.5">
            <dt className="text-[12px] text-muted-foreground">Saved</dt>
            <dd className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
              <NumberTicker
                value={goal.saved}
                format="currency"
                currency={currency}
                locale={locale}
                formatOptions={{ maximumFractionDigits: 0 }}
                className="text-2xl leading-7 font-medium tracking-tight tabular-nums"
              />
              <span className="truncate text-[13px] text-muted-foreground tabular-nums">
                of {money.format(goal.target)}
              </span>
              {flash && (
                <span
                  key={flash.key}
                  aria-live="polite"
                  className="ml-auto shrink-0 rounded-full bg-success/10 px-2 py-0.5 text-[12px] font-medium text-success tabular-nums transition-[opacity,translate] duration-300 ease-out starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none"
                >
                  +{money.format(flash.amount)}
                </span>
              )}
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-[12px] text-muted-foreground">Target date</dt>
            <dd className="text-[14px] font-medium tabular-nums">{month(due)}</dd>
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-[12px] text-muted-foreground">Monthly</dt>
            <dd className="text-[14px] font-medium tabular-nums">
              {money.format(goal.monthlyContribution)}
              <span className="font-normal text-muted-foreground">/mo</span>
            </dd>
          </div>
        </dl>
      </div>

      {history.length > 1 && (
        <div className="mx-5 flex items-center gap-4 rounded-xl bg-muted/50 px-3.5 py-2.5 dark:bg-white/[0.03]">
          <div className="flex min-w-0 flex-col">
            <span className="text-[12px] text-muted-foreground">Last {history.length} months</span>
            <span className="text-[13px] font-medium tabular-nums">
              {money.format(thisMonth)}
              <span className="font-normal text-muted-foreground"> this month</span>
            </span>
          </div>
          <Sparkline
            data={history}
            label={`${goal.name} contributions over the last ${history.length} months`}
            color={tone.solid}
            className="ml-auto h-9 w-28 shrink-0 @sm/goal:w-40"
          />
        </div>
      )}

      <footer className="mt-auto flex min-h-[60px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-5 py-3.5">
        {adding ? (
          <form onSubmit={submit} className="flex w-full items-center gap-2">
            <label className="flex h-8 min-w-0 flex-1 items-center gap-1 rounded-xl border bg-background px-3 text-[13px] text-muted-foreground focus-within:ring-2 focus-within:ring-ring">
              <span aria-hidden="true">$</span>
              <span className="sr-only">Contribution to {goal.name}</span>
              <input
                ref={input}
                type="number"
                inputMode="numeric"
                min={1}
                step="any"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.preventDefault();
                    close();
                  }
                }}
                className="w-full min-w-0 bg-transparent text-foreground tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </label>
            <button
              type="button"
              onClick={close}
              aria-label="Cancel"
              className="grid size-8 shrink-0 place-items-center rounded-xl border bg-card text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <IconX aria-hidden="true" size={14} stroke={1.75} />
            </button>
            <button
              type="submit"
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl bg-foreground px-3 text-[13px] font-medium text-background outline-none hover:bg-foreground/90 focus-visible:ring-2 focus-visible:ring-ring"
            >
              Add
            </button>
          </form>
        ) : (
          <>
            <p
              className={cn(
                "flex min-w-0 items-center gap-1.5 text-[13px]",
                behind ? "text-warning" : "text-muted-foreground",
              )}
            >
              <IconCalendarEvent aria-hidden="true" size={15} stroke={1.75} className="shrink-0" />
              <span className="truncate">
                {funded
                  ? "Target reached"
                  : behind
                    ? `Lands ${month(projection.projected)} · needs ${money.format(projection.needed)}/mo`
                    : projection.monthsLate < 0
                      ? `On track for ${month(projection.projected)}, ${-projection.monthsLate} mo early`
                      : `On track for ${month(projection.projected)}`}
              </span>
            </p>
            <button
              ref={trigger}
              type="button"
              onClick={() => {
                setDraft(String(goal.monthlyContribution));
                setAdding(true);
              }}
              disabled={funded}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl border bg-card px-3 text-[13px] font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
            >
              <IconPlus aria-hidden="true" size={14} stroke={1.75} />
              Add contribution
            </button>
          </>
        )}
      </footer>
    </li>
  );
}

/* Sample data --------------------------------------------------------------- */

/** Fictional savings goals for Acme Studio, as of early December 2026. */
export const sampleGoalProgress: GoalProgressData = {
  title: "Financial goals",
  asOf: "2026-12-07",
  currency: "USD",
  goals: [
    {
      id: "equipment",
      name: "Equipment refresh fund",
      description: "New laptops and displays for the design team",
      icon: <IconDeviceDesktop />,
      tone: "blue",
      saved: 15600,
      target: 24000,
      targetDate: "2027-06",
      monthlyContribution: 1500,
      history: [1500, 1500, 1200, 1500, 1800, 1500],
    },
    {
      id: "tax",
      name: "Tax reserve",
      description: "Federal and state estimates due in April",
      icon: <IconReceiptTax />,
      tone: "teal",
      saved: 41200,
      target: 48000,
      targetDate: "2027-04",
      monthlyContribution: 4000,
      history: [3600, 4000, 4000, 4400, 4000, 4000],
    },
    {
      id: "hiring",
      name: "Q1 hiring buffer",
      description: "Six months of runway for two senior designers",
      icon: <IconUserPlus />,
      tone: "violet",
      saved: 27500,
      target: 60000,
      targetDate: "2027-03",
      monthlyContribution: 6000,
      history: [4000, 4500, 5000, 6000, 6000, 6000],
    },
    {
      id: "office",
      name: "Office move",
      description: "Deposit, fit-out and movers for the new studio",
      icon: <IconBuildingSkyscraper />,
      tone: "amber",
      saved: 9800,
      target: 35000,
      targetDate: "2027-09",
      monthlyContribution: 2400,
      history: [1500, 2000, 2400, 2400, 2400, 2400],
    },
  ],
};
