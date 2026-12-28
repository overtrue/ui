"use client";

import * as React from "react";
import {
  IconAlertTriangle,
  IconArrowDownLeft,
  IconArrowUpRight,
  IconCircleCheck,
  IconInfoCircle,
} from "@tabler/icons-react";

import { cn } from "@/lib/utils";
import { NumberTicker } from "./number-ticker";
import { SegmentedControl } from "./segmented-control";

export interface CashForecastActual {
  /** Short x-axis label, e.g. "Sep". */
  label: string;
  /** Long label for the tooltip, e.g. "Sep 30, 2026". */
  date?: string;
  /** Closing cash balance in whole currency units. */
  balance: number;
}

export interface CashForecastMonth {
  label: string;
  date?: string;
}

export interface CashForecastScenario {
  id: string;
  label: string;
  /** One line on what the scenario assumes. */
  description?: string;
  /** Baseline operating inflow per forecast month, before the listed events. */
  inflow: number[];
  /** Baseline operating outflow per forecast month, as positive numbers. */
  outflow: number[];
  /** Half-width of the confidence band one month out. It widens with the square root of the horizon. */
  spread: number;
}

export interface CashForecastEvent {
  id: string;
  label: string;
  /** Counterparty or context, e.g. "Northwind · milestone 3 of 3". */
  detail?: string;
  /** Index into `months`: the month the cash moves. */
  month: number;
  /** Display date, e.g. "Feb 12". */
  date: string;
  /** Signed amount: positive for inflows, negative for outflows. */
  amount: number;
  /** Whether the event counts toward the forecast at first. Defaults to true. */
  included?: boolean;
}

export interface CashForecastData {
  title?: string;
  /** Today's date as shown in the header and on the marker, e.g. "Dec 7, 2026". */
  asOf: string;
  currency?: string;
  /** Recorded balances, oldest first. The last one is today's balance. */
  actuals: CashForecastActual[];
  /** The forecast months that follow today. */
  months: CashForecastMonth[];
  scenarios: CashForecastScenario[];
  defaultScenario?: string;
  /** Large one-off inflows and outflows layered on top of the baseline. */
  events: CashForecastEvent[];
  /** The balance the studio never wants to drop below. */
  minimumBalance: number;
}

export interface CashForecastProps
  extends Omit<React.ComponentProps<"section">, "title"> {
  data: CashForecastData;
  /** Controlled scenario id. */
  scenario?: string;
  onScenarioChange?: (id: string) => void;
  /** Called with the ids of the included events whenever a toggle changes. */
  onEventsChange?: (included: string[]) => void;
  /** Plot height in pixels. Defaults to 260. */
  height?: number;
  locale?: string;
}

interface Projection {
  balance: number[];
  low: number[];
  high: number[];
  net: number[];
}

/** Rolls today's balance forward month by month: baseline flows plus included events. */
export function projectCashForecast(
  data: CashForecastData,
  scenario: CashForecastScenario,
  included: ReadonlySet<string>,
): Projection {
  const start = data.actuals.at(-1)?.balance ?? 0;
  const balance: number[] = [];
  const low: number[] = [];
  const high: number[] = [];
  const net: number[] = [];
  let running = start;
  data.months.forEach((_, i) => {
    const events = data.events
      .filter((e) => e.month === i && included.has(e.id))
      .reduce((sum, e) => sum + e.amount, 0);
    const change =
      (scenario.inflow[i] ?? 0) - (scenario.outflow[i] ?? 0) + events;
    running += change;
    const spread = scenario.spread * Math.sqrt(i + 1);
    net.push(change);
    balance.push(running);
    low.push(running - spread);
    high.push(running + spread);
  });
  return { balance, low, high, net };
}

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

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Eases an array of numbers toward its target so the forecast glides between scenarios. */
function useTweenedArray(target: number[], duration = 420) {
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = React.useState(target);
  const shownRef = React.useRef(target);
  const key = target.join(",");

  React.useEffect(() => {
    const from = shownRef.current;
    if (reduced || from.length !== target.length) {
      shownRef.current = target;
      setShown(target);
      return;
    }
    let frame = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / duration);
      const eased = 1 - (1 - t) ** 3;
      const next = target.map((v, i) => from[i] + (v - from[i]) * eased);
      shownRef.current = next;
      setShown(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // The key captures the target's contents.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reduced, duration]);

  return shown;
}

const SERIES = "var(--color-chart-1)";

const avg = (values: number[]) =>
  values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;

/** A six-month cash forecast: actuals, a scenario-driven projection with a confidence band, runway, and the events behind it. */
export function CashForecast({
  data,
  scenario: scenarioProp,
  onScenarioChange,
  onEventsChange,
  height = 260,
  locale = "en-US",
  className,
  ...props
}: CashForecastProps) {
  const id = React.useId();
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
      signDisplay: "always",
    });
    // A true minus sign lines up with the plus in tabular figures.
    const signedFormat = (value: number) =>
      signed.format(value).replace("-", "\u2212");
    return { exact, compact, signed: { format: signedFormat } };
  }, [currency, locale]);

  const [scenarioState, setScenarioState] = React.useState(
    data.defaultScenario ?? data.scenarios[0]?.id,
  );
  const scenarioId = scenarioProp ?? scenarioState;
  const scenario =
    data.scenarios.find((s) => s.id === scenarioId) ?? data.scenarios[0];
  const selectScenario = (next: string) => {
    setScenarioState(next);
    onScenarioChange?.(next);
  };

  const [included, setIncluded] = React.useState<Set<string>>(
    () =>
      new Set(data.events.filter((e) => e.included !== false).map((e) => e.id)),
  );
  const toggleEvent = (eventId: string) => {
    setIncluded((current) => {
      const next = new Set(current);
      if (next.has(eventId)) next.delete(eventId);
      else next.add(eventId);
      onEventsChange?.([...next]);
      return next;
    });
  };

  const projection = React.useMemo(
    () => projectCashForecast(data, scenario, included),
    [data, scenario, included],
  );

  const today = data.actuals.at(-1)?.balance ?? 0;
  const months = data.months.length;
  const totalNet = projection.net.reduce((a, b) => a + b, 0);
  const burn = months ? -totalNet / months : 0;
  const runway = burn > 0 ? today / burn : Infinity;
  const end = projection.balance.at(-1) ?? today;
  const lowestIndex = projection.balance.reduce(
    (best, v, i, arr) => (v < arr[best] ? i : best),
    0,
  );
  const lowest = projection.balance[lowestIndex] ?? today;
  const breachIndex = projection.balance.findIndex(
    (v) => v < data.minimumBalance,
  );
  const lowBreachIndex = projection.low.findIndex(
    (v) => v < data.minimumBalance,
  );
  const status: "breach" | "risk" | "clear" =
    breachIndex >= 0 ? "breach" : lowBreachIndex >= 0 ? "risk" : "clear";
  const monthName = (i: number) =>
    data.months[i]?.date ?? data.months[i]?.label ?? "";
  const includedNet = data.events
    .filter((e) => included.has(e.id))
    .reduce((sum, e) => sum + e.amount, 0);

  const [hoverEvent, setHoverEvent] = React.useState<number | null>(null);

  return (
    <section
      data-slot="cash-forecast"
      aria-label={`${data.title ?? "Cash forecast"}, as of ${data.asOf}`}
      className={cn(
        "@container/forecast min-w-0 text-foreground",
        className,
      )}
      {...props}
    >
      <div className="grid gap-4 @5xl/forecast:grid-cols-[minmax(0,1fr)_360px]">
        <div
          data-slot="cash-forecast-main"
          className="flex min-w-0 flex-col rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
        >
          <header className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
            <div className="min-w-0">
              <h2 className="text-[15px] leading-6 font-medium">
                {data.title ?? "Cash forecast"}
              </h2>
              <p className="text-[13px] leading-5 text-muted-foreground">
                {months}-month projection from today’s balance · {data.asOf}
              </p>
            </div>
            <SegmentedControl
              aria-label="Forecast scenario"
              data-slot="cash-forecast-scenarios"
              options={data.scenarios.map((s) => ({
                value: s.id,
                label: s.label,
              }))}
              value={scenario.id}
              onValueChange={selectScenario}
              className="max-w-full"
            />
          </header>

          <dl
            data-slot="cash-forecast-stats"
            className="mx-3 mt-5 grid grid-cols-2 @sm/forecast:mx-5 gap-y-4 rounded-xl border bg-muted/30 py-3.5 @2xl/forecast:grid-cols-4 dark:bg-white/[0.02]"
          >
            <Stat label="Cash today" className="border-r">
              {money.exact.format(today)}
            </Stat>
            <Stat
              label={`Projected ${data.months.at(-1)?.label ?? ""}`}
              className="@2xl/forecast:border-r"
              hint={
                <span
                  className={cn(
                    "tabular-nums",
                    end >= today ? "text-success" : "text-muted-foreground",
                  )}
                >
                  {money.signed.format(end - today)}
                </span>
              }
            >
              <NumberTicker
                value={Math.round(end)}
                format="currency"
                currency={currency}
                locale={locale}
                formatOptions={{ maximumFractionDigits: 0 }}
                duration={500}
              />
            </Stat>
            <Stat
              label="Runway"
              className="border-r"
              hint={
                Number.isFinite(runway)
                  ? `${money.compact.format(burn)}/mo net burn`
                  : "Cash-flow positive"
              }
            >
              {Number.isFinite(runway) ? (
                <span data-slot="cash-forecast-runway">
                  <NumberTicker
                    value={Math.round(runway * 10) / 10}
                    locale={locale}
                    formatOptions={{
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                    }}
                    duration={500}
                  />
                  <span className="ml-1 text-[13px] font-normal tracking-normal text-muted-foreground">
                    months
                  </span>
                </span>
              ) : (
                "∞"
              )}
            </Stat>
            <Stat
              label="Lowest point"
              hint={monthName(lowestIndex)}
              tone={
                lowest < data.minimumBalance ? "text-destructive" : undefined
              }
            >
              <NumberTicker
                value={Math.round(lowest)}
                format="currency"
                currency={currency}
                locale={locale}
                formatOptions={{ maximumFractionDigits: 0 }}
                duration={500}
              />
            </Stat>
          </dl>

          <ForecastChart
            id={id}
            data={data}
            projection={projection}
            height={height}
            money={money}
            includedIds={included}
            highlight={hoverEvent}
            breachIndex={breachIndex}
          />

          <div
            role="status"
            data-slot="cash-forecast-status"
            data-status={status}
            className={cn(
              "mx-5 mt-1 mb-5 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[13px] leading-5",
              status === "breach" &&
                "border-destructive/25 bg-destructive/[0.06] dark:bg-destructive/10",
              status === "risk" &&
                "border-warning/25 bg-warning/[0.07] dark:bg-warning/10",
              status === "clear" && "bg-muted/30 dark:bg-white/[0.02]",
            )}
          >
            {status === "breach" ? (
              <IconAlertTriangle
                aria-hidden="true"
                size={16}
                stroke={1.75}
                className="mt-0.5 shrink-0 text-destructive"
              />
            ) : status === "risk" ? (
              <IconInfoCircle
                aria-hidden="true"
                size={16}
                stroke={1.75}
                className="mt-0.5 shrink-0 text-warning"
              />
            ) : (
              <IconCircleCheck
                aria-hidden="true"
                size={16}
                stroke={1.75}
                className="mt-0.5 shrink-0 text-success"
              />
            )}
            <p className="min-w-0">
              {status === "breach" ? (
                <>
                  <span className="font-medium">
                    Falls below the {money.compact.format(data.minimumBalance)}{" "}
                    minimum in {monthName(breachIndex)}.
                  </span>{" "}
                  <span className="text-muted-foreground">
                    The {scenario.label.toLowerCase()} case reaches{" "}
                    {money.exact.format(lowest)}. Pull an inflow forward or
                    defer an outflow to stay above the floor.
                  </span>
                </>
              ) : status === "risk" ? (
                <>
                  <span className="font-medium">
                    The low end of the range touches the minimum in{" "}
                    {monthName(lowBreachIndex)}.
                  </span>{" "}
                  <span className="text-muted-foreground">
                    The central projection keeps{" "}
                    {money.compact.format(
                      lowest - data.minimumBalance,
                    )}{" "}
                    of headroom at its lowest point.
                  </span>
                </>
              ) : (
                <>
                  <span className="font-medium">
                    Stays above the {money.compact.format(data.minimumBalance)}{" "}
                    minimum through {data.months.at(-1)?.label}.
                  </span>{" "}
                  <span className="text-muted-foreground">
                    Even the low end of the range keeps a cushion.
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        <div
          data-slot="cash-forecast-events"
          className="flex min-w-0 flex-col rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
        >
          <div className="px-5 pt-5">
            <h3 className="text-[15px] leading-6 font-medium">
              What moves the forecast
            </h3>
            <p className="text-[13px] leading-5 text-muted-foreground">
              Large one-off items. Switch one off to see the forecast without
              it.
            </p>
          </div>
          <ul
            className="mt-3 flex flex-col px-2"
            onPointerLeave={() => setHoverEvent(null)}
          >
            {data.events.map((event) => {
              const on = included.has(event.id);
              const inflow = event.amount >= 0;
              const Icon = inflow ? IconArrowDownLeft : IconArrowUpRight;
              return (
                <li key={event.id}>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    data-slot="cash-forecast-event"
                    data-included={on || undefined}
                    onClick={() => toggleEvent(event.id)}
                    onPointerEnter={() => setHoverEvent(event.month)}
                    onFocus={() => setHoverEvent(event.month)}
                    onBlur={() => setHoverEvent(null)}
                    className="group/event flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-150 outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-white/[0.04]"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-[9px] transition-opacity duration-150",
                        inflow
                          ? "bg-success/10 text-success"
                          : "bg-destructive/10 text-destructive",
                        !on && "opacity-50",
                      )}
                    >
                      <Icon size={16} stroke={1.75} />
                    </span>
                    <span
                      className={cn(
                        "flex min-w-0 flex-1 flex-col gap-0.5 transition-opacity duration-150",
                        !on && "opacity-55",
                      )}
                    >
                      <span className="flex min-w-0 items-baseline gap-2">
                        <span className="truncate text-[13px] leading-5 font-medium">
                          {event.label}
                        </span>
                        <span
                          className={cn(
                            "ml-auto shrink-0 text-[13px] leading-5 font-medium tabular-nums",
                            inflow ? "text-success" : "text-destructive",
                            !on && "line-through decoration-1",
                          )}
                        >
                          {money.signed.format(event.amount)}
                        </span>
                      </span>
                      <span className="truncate text-[12px] leading-4 text-muted-foreground">
                        {event.date}
                        {event.detail ? ` · ${event.detail}` : ""}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "relative h-[18px] w-[30px] shrink-0 rounded-full transition-colors duration-200",
                        on ? "bg-foreground" : "bg-muted-foreground/25",
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-[2px] left-[2px] size-[14px] rounded-full bg-background shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-transform duration-200 ease-out motion-reduce:transition-none",
                          on && "translate-x-3",
                        )}
                      />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div
            data-slot="cash-forecast-baseline"
            className="mx-5 mt-auto mb-4 rounded-xl border bg-muted/30 px-3.5 py-3 dark:bg-white/[0.02]"
          >
            <p className="text-[12px] leading-4 text-muted-foreground">
              <span className="font-medium text-foreground">
                {scenario.label}
              </span>
              {scenario.description ? ` · ${scenario.description}` : ""}
            </p>
            <dl className="mt-2.5 grid grid-cols-2 gap-3 text-[12px] leading-4">
              <div>
                <dt className="text-muted-foreground">Baseline inflow</dt>
                <dd className="mt-0.5 text-[13px] font-medium tabular-nums">
                  {money.compact.format(avg(scenario.inflow))}
                  <span className="font-normal text-muted-foreground">/mo</span>
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Baseline outflow</dt>
                <dd className="mt-0.5 text-[13px] font-medium tabular-nums">
                  {money.compact.format(avg(scenario.outflow))}
                  <span className="font-normal text-muted-foreground">/mo</span>
                </dd>
              </div>
            </dl>
          </div>
          <div className="mx-5 flex items-center justify-between gap-3 border-t pt-3.5 pb-5 text-[13px]">
            <span className="text-muted-foreground">
              Net of {included.size} included{" "}
              {included.size === 1 ? "item" : "items"}
            </span>
            <span
              className={cn(
                "font-medium tabular-nums",
                includedNet >= 0 ? "text-success" : "text-destructive",
              )}
            >
              {money.signed.format(includedNet)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({
  label,
  hint,
  tone,
  className,
  children,
}: {
  label: React.ReactNode;
  hint?: React.ReactNode;
  tone?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-slot="cash-forecast-stat"
      className={cn("flex min-w-0 flex-col gap-1 px-2.5 @sm/forecast:px-4", className)}
    >
      <dt className="text-[12px] leading-4 text-muted-foreground">
        {label}
      </dt>
      <dd
        className={cn(
          "text-base leading-7 font-medium tracking-tight tabular-nums @xs/forecast:text-xl",
          tone,
        )}
      >
        {children}
      </dd>
      {hint ? (
        <dd className="text-[12px] leading-4 text-muted-foreground">
          {hint}
        </dd>
      ) : null}
    </div>
  );
}

function ForecastChart({
  id,
  data,
  projection,
  height,
  money,
  includedIds,
  highlight,
  breachIndex,
}: {
  id: string;
  data: CashForecastData;
  projection: Projection;
  height: number;
  money: { exact: Intl.NumberFormat; compact: Intl.NumberFormat };
  includedIds: ReadonlySet<string>;
  /** A forecast month index to point at, e.g. while an event row is hovered. */
  highlight: number | null;
  breachIndex: number;
}) {
  const plotRef = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);
  const [active, setActive] = React.useState<number | null>(null);
  const [focused, setFocused] = React.useState(false);

  React.useLayoutEffect(() => {
    const node = plotRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const balance = useTweenedArray(projection.balance);
  const low = useTweenedArray(projection.low);
  const high = useTweenedArray(projection.high);

  const actuals = data.actuals;
  const todayIndex = actuals.length - 1;
  const n = actuals.length + data.months.length;
  const labels = [
    ...actuals.map((a) => a.label),
    ...data.months.map((m) => m.label),
  ];
  const values = [...actuals.map((a) => a.balance), ...balance];

  const peak = Math.max(
    data.minimumBalance,
    ...actuals.map((a) => a.balance),
    ...projection.high,
  );
  const scale = niceScale(peak * 1.04);
  const longestTick = scale.ticks
    .map((t) => money.compact.format(t))
    .reduce((a, b) => (b.length > a.length ? b : a), "");

  const inset = 10;
  const x = (i: number) =>
    n > 1 ? inset + (i * (width - inset * 2)) / (n - 1) : width / 2;
  const y = (v: number) => height - (Math.max(0, v) / scale.max) * height;
  const fmt = (v: number) => v.toFixed(1);

  const actualPath = actuals
    .map((a, i) => `${i ? "L" : "M"}${fmt(x(i))},${fmt(y(a.balance))}`)
    .join("");
  const actualArea = `${actualPath}L${fmt(x(todayIndex))},${height}L${fmt(x(0))},${height}Z`;
  const forecastPoints = [
    [x(todayIndex), y(actuals[todayIndex]?.balance ?? 0)],
    ...balance.map((v, i) => [x(todayIndex + 1 + i), y(v)]),
  ];
  const forecastPath = forecastPoints
    .map(([px, py], i) => `${i ? "L" : "M"}${fmt(px)},${fmt(py)}`)
    .join("");
  const bandTop = [
    [x(todayIndex), y(actuals[todayIndex]?.balance ?? 0)],
    ...high.map((v, i) => [x(todayIndex + 1 + i), y(v)]),
  ];
  const bandBottom = low
    .map((v, i) => [x(todayIndex + 1 + i), y(v)])
    .reverse();
  const bandPath =
    [...bandTop, ...bandBottom]
      .map(([px, py], i) => `${i ? "L" : "M"}${fmt(px)},${fmt(py)}`)
      .join("") + "Z";
  const floorY = y(data.minimumBalance);

  // Where the projection first dips through the floor, interpolated between months.
  let breachPoint: [number, number] | null = null;
  if (breachIndex >= 0) {
    const i = todayIndex + 1 + breachIndex;
    const prev = values[i - 1];
    const curr = values[i];
    if (prev != null && curr != null && prev !== curr) {
      const t = Math.min(
        1,
        Math.max(0, (prev - data.minimumBalance) / (prev - curr)),
      );
      breachPoint = [x(i - 1) + (x(i) - x(i - 1)) * t, floorY];
    }
  }

  const shown = active ?? (highlight != null ? todayIndex + 1 + highlight : null);
  const isForecast = shown != null && shown > todayIndex;
  const fIndex = shown != null ? shown - todayIndex - 1 : -1;
  const monthEvents =
    isForecast
      ? data.events.filter((e) => e.month === fIndex && includedIds.has(e.id))
      : [];

  const move = (index: number) => setActive(Math.max(0, Math.min(n - 1, index)));
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const from = active ?? -1;
    if (event.key === "ArrowRight") move(from + 1);
    else if (event.key === "ArrowLeft") move(from < 0 ? n - 1 : from - 1);
    else if (event.key === "Home") move(0);
    else if (event.key === "End") move(n - 1);
    else if (event.key === "Escape") setActive(null);
    else return;
    event.preventDefault();
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!width || n < 2) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const index = Math.round(((px - inset) / (width - inset * 2)) * (n - 1));
    setActive(Math.max(0, Math.min(n - 1, index)));
  };

  const describe = (i: number) => {
    if (i <= todayIndex)
      return `${actuals[i].date ?? actuals[i].label}: actual balance ${money.exact.format(actuals[i].balance)}`;
    const f = i - todayIndex - 1;
    return `${data.months[f].date ?? data.months[f].label}: forecast ${money.exact.format(projection.balance[f])}, range ${money.compact.format(projection.low[f])} to ${money.compact.format(projection.high[f])}`;
  };

  const tooltipLeft = shown != null && shown < n / 2;

  return (
    <div data-slot="cash-forecast-chart" className="flex flex-col gap-3 pt-5">
      <ul
        data-slot="cash-forecast-legend"
        className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 text-[12px] leading-4 text-muted-foreground"
      >
        <li className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-0.5 w-3.5 rounded-full"
            style={{ background: SERIES }}
          />
          Actual
        </li>
        <li className="inline-flex items-center gap-1.5">
          <svg aria-hidden="true" width="14" height="2" className="overflow-visible">
            <line
              x1="0"
              x2="14"
              y1="1"
              y2="1"
              stroke={SERIES}
              strokeWidth="2"
              strokeDasharray="4 3"
              strokeLinecap="round"
            />
          </svg>
          Forecast
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-[3px]"
            style={{
              background: `color-mix(in oklab, ${SERIES} 18%, transparent)`,
            }}
          />
          Likely range
        </li>
        <li className="inline-flex items-center gap-1.5">
          <svg aria-hidden="true" width="14" height="2" className="overflow-visible text-destructive">
            <line
              x1="0"
              x2="14"
              y1="1"
              y2="1"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="2 2.5"
            />
          </svg>
          Minimum {money.compact.format(data.minimumBalance)}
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
          ref={plotRef}
          role="group"
          tabIndex={0}
          aria-roledescription="line chart"
          aria-label="Cash balance, actual then forecast. Use left and right arrows to read each month."
          aria-describedby={`${id}-forecast-live`}
          data-slot="cash-forecast-plot"
          className="relative touch-pan-y rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card"
          style={{ height }}
          onKeyDown={onKeyDown}
          onPointerMove={onPointerMove}
          onPointerLeave={() => {
            if (!focused) setActive(null);
          }}
          onFocus={() => {
            setFocused(true);
            if (active == null) setActive(todayIndex);
          }}
          onBlur={() => {
            setFocused(false);
            setActive(null);
          }}
        >
          {width > 0 ? (
            <svg
              aria-hidden="true"
              width={width}
              height={height}
              className="absolute inset-0 overflow-visible"
            >
              <rect
                x={x(todayIndex)}
                y={0}
                width={Math.max(0, width - x(todayIndex))}
                height={height}
                className="fill-foreground/[0.025] dark:fill-white/[0.025]"
              />
              {scale.ticks.map((tick) => (
                <line
                  key={tick}
                  x1={0}
                  x2={width}
                  y1={y(tick)}
                  y2={y(tick)}
                  className={tick === 0 ? "stroke-border" : "stroke-border/70"}
                  strokeDasharray={tick === 0 ? undefined : "3 3"}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              <path
                d={actualArea}
                fill={SERIES}
                fillOpacity={0.07}
              />
              <path
                d={bandPath}
                fill={`color-mix(in oklab, ${SERIES} 16%, transparent)`}
              />
              <line
                x1={0}
                x2={width}
                y1={floorY}
                y2={floorY}
                className="stroke-destructive/70"
                strokeWidth={1.5}
                strokeDasharray="2 3"
              />
              <line
                x1={x(todayIndex)}
                x2={x(todayIndex)}
                y1={0}
                y2={height}
                className="stroke-foreground/25"
                strokeWidth={1}
              />
              <path
                d={actualPath}
                fill="none"
                stroke={SERIES}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <path
                d={forecastPath}
                fill="none"
                stroke={SERIES}
                strokeWidth={2}
                strokeDasharray="5 4"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {shown != null ? (
                <line
                  x1={x(shown)}
                  x2={x(shown)}
                  y1={0}
                  y2={height}
                  className="stroke-foreground/20"
                  strokeDasharray={shown === todayIndex ? undefined : "2 2"}
                />
              ) : null}
              {breachPoint ? (
                <g>
                  <circle
                    cx={breachPoint[0]}
                    cy={breachPoint[1]}
                    r={7}
                    className="fill-destructive/20"
                  />
                  <circle
                    cx={breachPoint[0]}
                    cy={breachPoint[1]}
                    r={3.5}
                    className="fill-destructive stroke-card"
                    strokeWidth={2}
                  />
                </g>
              ) : null}
              <circle
                cx={x(todayIndex)}
                cy={y(actuals[todayIndex]?.balance ?? 0)}
                r={4.5}
                fill={SERIES}
                className="stroke-card"
                strokeWidth={2}
              />
              {shown != null && values[shown] != null ? (
                <circle
                  cx={x(shown)}
                  cy={y(values[shown])}
                  r={4.5}
                  className={cn(
                    "stroke-card",
                    shown > todayIndex && "fill-card",
                  )}
                  fill={shown > todayIndex ? undefined : SERIES}
                  stroke={shown > todayIndex ? SERIES : undefined}
                  strokeWidth={2}
                />
              ) : null}
            </svg>
          ) : null}

          {width > 0 ? (
            <span
              aria-hidden="true"
              data-slot="cash-forecast-today"
              className="pointer-events-none absolute -top-2.5 -translate-x-1/2 rounded-full border bg-card px-2 py-px text-[11px] leading-4 font-medium whitespace-nowrap shadow-[0_1px_2px_rgb(0_0_0/0.06)]"
              style={{ left: x(todayIndex) }}
            >
              Today
            </span>
          ) : null}

          {shown != null && width > 0 ? (
            <div
              aria-hidden="true"
              data-slot="cash-forecast-tooltip"
              className="pointer-events-none absolute top-3 z-10 w-56 rounded-xl border bg-popover px-3 py-2.5 text-popover-foreground shadow-[0_8px_24px_-6px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.06)] dark:shadow-[0_8px_24px_-6px_rgb(0_0_0/0.6)]"
              style={
                tooltipLeft
                  ? { left: Math.min(x(shown) + 12, width - 224) }
                  : { left: Math.max(x(shown) - 12 - 224, 0) }
              }
            >
              <p className="flex items-center justify-between gap-2 text-[12px] leading-4 font-medium">
                <span>
                  {shown <= todayIndex
                    ? (actuals[shown].date ?? actuals[shown].label)
                    : (data.months[fIndex].date ?? data.months[fIndex].label)}
                </span>
                <span className="font-normal text-muted-foreground">
                  {shown === todayIndex
                    ? "Today"
                    : shown < todayIndex
                      ? "Actual"
                      : "Forecast"}
                </span>
              </p>
              <p className="mt-1 text-[15px] leading-6 font-medium tabular-nums">
                {money.exact.format(values[shown])}
              </p>
              {isForecast ? (
                <>
                  <p className="text-[12px] leading-4 text-muted-foreground tabular-nums">
                    Range {money.compact.format(projection.low[fIndex])} –{" "}
                    {money.compact.format(projection.high[fIndex])}
                  </p>
                  {monthEvents.length ? (
                    <ul className="mt-2 flex flex-col gap-1 border-t pt-2">
                      {monthEvents.map((e) => (
                        <li
                          key={e.id}
                          className="flex items-center gap-2 text-[12px] leading-4"
                        >
                          <span className="min-w-0 truncate text-muted-foreground">
                            {e.label}
                          </span>
                          <span
                            className={cn(
                              "ml-auto shrink-0 font-medium tabular-nums",
                              e.amount >= 0
                                ? "text-success"
                                : "text-destructive",
                            )}
                          >
                            {e.amount >= 0 ? "+" : "−"}
                            {money.compact.format(Math.abs(e.amount))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </>
              ) : null}
            </div>
          ) : null}

          <span id={`${id}-forecast-live`} aria-live="polite" className="sr-only">
            {focused && active != null ? describe(active) : ""}
          </span>
        </div>

        <div aria-hidden="true" />
        <div
          aria-hidden="true"
          className="relative mt-2 h-4 text-[11px] leading-4 text-muted-foreground"
        >
          {width > 0
            ? labels.map((label, i) => {
                const every = width / n < 30 ? 2 : 1;
                if (i % every !== 0 && i !== todayIndex) return null;
                if (every === 2 && i !== todayIndex && Math.abs(i - todayIndex) === 1)
                  return null;
                return (
                  <span
                    key={i}
                    className={cn(
                      "absolute top-0 -translate-x-1/2 whitespace-nowrap transition-colors duration-150",
                      (shown === i || i === todayIndex) && "text-foreground",
                    )}
                    style={{ left: x(i) }}
                  >
                    {label}
                  </span>
                );
              })
            : null}
        </div>
      </div>
    </div>
  );
}

/* Sample data --------------------------------------------------------------- */

const expectedInflow = [178000, 181000, 176000, 184000, 179000, 182000];
const expectedOutflow = [203000, 205500, 204800, 206200, 206900, 207420];
const scaled = (values: number[], factor: number) =>
  values.map((v) => Math.round((v * factor) / 100) * 100);

/** Fictional cash forecast for Acme Studio, for demos and tests. */
export const sampleCashForecast: CashForecastData = {
  title: "Cash forecast",
  asOf: "Dec 7, 2026",
  currency: "USD",
  actuals: [
    { label: "Jul", date: "Jul 31, 2026", balance: 356200 },
    { label: "Aug", date: "Aug 31, 2026", balance: 365000 },
    { label: "Sep", date: "Sep 30, 2026", balance: 388400 },
    { label: "Oct", date: "Oct 31, 2026", balance: 376150 },
    { label: "Nov", date: "Nov 30, 2026", balance: 401300 },
    { label: "Dec", date: "Dec 7, 2026", balance: 412800 },
  ],
  months: [
    { label: "Jan", date: "Jan 2027" },
    { label: "Feb", date: "Feb 2027" },
    { label: "Mar", date: "Mar 2027" },
    { label: "Apr", date: "Apr 2027" },
    { label: "May", date: "May 2027" },
    { label: "Jun", date: "Jun 2027" },
  ],
  defaultScenario: "expected",
  scenarios: [
    {
      id: "conservative",
      label: "Conservative",
      description: "Client billings 8% below plan, costs 1% above",
      inflow: scaled(expectedInflow, 0.92),
      outflow: scaled(expectedOutflow, 1.01),
      spread: 28000,
    },
    {
      id: "expected",
      label: "Expected",
      description: "Signed work and the current hiring plan",
      inflow: expectedInflow,
      outflow: expectedOutflow,
      spread: 22000,
    },
    {
      id: "optimistic",
      label: "Optimistic",
      description: "Two pipeline deals close in Q1",
      inflow: scaled(expectedInflow, 1.07),
      outflow: expectedOutflow,
      spread: 25000,
    },
  ],
  events: [
    {
      id: "tax",
      label: "Q4 estimated tax",
      detail: "Federal and state",
      month: 0,
      date: "Jan 15",
      amount: -52000,
    },
    {
      id: "renewals",
      label: "Software renewals",
      detail: "Figma, Adobe, Linear",
      month: 0,
      date: "Jan 28",
      amount: -38400,
    },
    {
      id: "northwind",
      label: "Northwind rebrand",
      detail: "Final milestone",
      month: 1,
      date: "Feb 12",
      amount: 86000,
    },
    {
      id: "halcyon",
      label: "Halcyon retainer",
      detail: "H1 paid upfront",
      month: 2,
      date: "Mar 3",
      amount: 60000,
    },
    {
      id: "lease",
      label: "Studio expansion",
      detail: "Second-floor deposit",
      month: 3,
      date: "Apr 1",
      amount: -45000,
    },
    {
      id: "equipment",
      label: "Equipment refresh",
      detail: "8 workstations",
      month: 4,
      date: "May 18",
      amount: -31200,
    },
  ],
  minimumBalance: 200000,
};
