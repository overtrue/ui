"use client";

import * as React from "react";
import {
  IconAlertTriangle,
  IconArrowDownRight,
  IconArrowUpRight,
  IconChevronDown,
  IconLoader2,
  IconRefresh,
} from "@tabler/icons-react";

import { cn } from "@/lib/utils";
import { Sparkline } from "./sparkline";

export type AccountType = "operating" | "savings" | "credit" | "processor";
export type AccountSyncStatus = "synced" | "attention" | "syncing";
export type AccountTone = "blue" | "violet" | "teal" | "amber" | "rose" | "lime" | "indigo" | "orange";

const TONES: Record<AccountTone, [string, string]> = {
  blue: ["oklch(0.74 0.14 248)", "oklch(0.58 0.2 260)"],
  violet: ["oklch(0.74 0.15 295)", "oklch(0.56 0.22 290)"],
  teal: ["oklch(0.8 0.12 195)", "oklch(0.64 0.13 210)"],
  amber: ["oklch(0.86 0.15 88)", "oklch(0.75 0.17 65)"],
  rose: ["oklch(0.76 0.15 12)", "oklch(0.6 0.21 15)"],
  lime: ["oklch(0.88 0.18 128)", "oklch(0.72 0.19 140)"],
  indigo: ["oklch(0.7 0.13 275)", "oklch(0.5 0.19 275)"],
  orange: ["oklch(0.82 0.14 55)", "oklch(0.68 0.19 40)"],
};

const TYPE_ORDER: AccountType[] = ["operating", "savings", "credit", "processor"];
const TYPE_LABEL: Record<AccountType, string> = {
  operating: "Operating",
  savings: "Savings",
  credit: "Credit",
  processor: "Payment processors",
};
const TYPE_SHORT: Record<AccountType, string> = {
  operating: "Operating",
  savings: "Savings",
  credit: "Credit",
  processor: "Processors",
};
const TYPE_COLOR: Record<AccountType, string> = {
  operating: "var(--color-chart-1)",
  savings: "var(--color-chart-2)",
  credit: "var(--color-chart-5)",
  processor: "var(--color-chart-4)",
};

export interface ConnectedAccount {
  id: string;
  /** What the account is for, e.g. "Operating checking". */
  name: string;
  institution: string;
  /** Two letters for the institution tile. Defaults to the institution's initials. */
  initials?: string;
  tone?: AccountTone;
  type: AccountType;
  /** Last four digits; rendered as "•• 4821". */
  mask: string;
  /** Current balance in whole currency units. Credit balances owed are negative. */
  balance: number;
  /** Daily balances for the last 30 days, oldest first, ending at `balance`. */
  history?: number[];
  status?: AccountSyncStatus;
  /** When the last sync happened, e.g. "2m ago". */
  syncedAgo?: string;
  /** Why the connection needs attention, e.g. "Login expired". */
  issue?: string;
}

export interface AccountBalancesData {
  title?: string;
  /** ISO currency code. Defaults to USD. */
  currency?: string;
  accounts: ConnectedAccount[];
}

export interface AccountBalancesProps extends Omit<React.ComponentProps<"section">, "title"> {
  data: AccountBalancesData;
  locale?: string;
  /**
   * Called when Reconnect is pressed. Resolve when the connection is restored.
   * Without it the block simulates a short reconnect.
   */
  onReconnect?: (id: string) => Promise<void> | void;
}

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

/** Connected bank, card and processor accounts: the total with its trend, the split by type, and each account's sync state. */
export function AccountBalances({
  data,
  locale = "en-US",
  onReconnect,
  className,
  ...props
}: AccountBalancesProps) {
  const currency = data.currency ?? "USD";
  const money = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }),
    [locale, currency],
  );
  const percent = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    [locale],
  );

  const [sync, setSync] = React.useState<Record<string, { status: AccountSyncStatus; ago?: string }>>({});
  const [collapsed, setCollapsed] = React.useState<Partial<Record<AccountType, boolean>>>({});
  const [activeType, setActiveType] = React.useState<AccountType | null>(null);
  const timers = React.useRef<number[]>([]);
  React.useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  const reconnect = async (id: string) => {
    setSync((current) => ({ ...current, [id]: { status: "syncing" } }));
    try {
      if (onReconnect) await onReconnect(id);
      else await new Promise<void>((resolve) => timers.current.push(window.setTimeout(resolve, 1600)));
      setSync((current) => ({ ...current, [id]: { status: "synced", ago: "just now" } }));
    } catch {
      setSync((current) => ({ ...current, [id]: { status: "attention" } }));
    }
  };

  const accounts = data.accounts.map((account) => ({
    ...account,
    status: sync[account.id]?.status ?? account.status ?? "synced",
    syncedAgo: sync[account.id]?.ago ?? account.syncedAgo,
  }));
  const total = accounts.reduce((sum, account) => sum + account.balance, 0);

  // The total's trend is the sum of the account histories, aligned from the most recent day.
  const length = Math.max(0, ...accounts.map((account) => account.history?.length ?? 0));
  const totalHistory = Array.from({ length }, (_, index) =>
    accounts.reduce((sum, account) => {
      const history = account.history;
      if (!history?.length) return sum + account.balance;
      const offset = length - history.length;
      return sum + (index < offset ? history[0] : history[index - offset]);
    }, 0),
  );
  const previous = totalHistory[0] ?? total;
  const change = total - previous;
  const changeRatio = previous !== 0 ? change / Math.abs(previous) : 0;
  const attention = accounts.filter((account) => account.status === "attention").length;

  const groups = TYPE_ORDER.map((type) => {
    const items = accounts.filter((account) => account.type === type);
    return { type, items, subtotal: items.reduce((sum, account) => sum + account.balance, 0) };
  }).filter((group) => group.items.length > 0);
  const assetGroups = groups.filter((group) => group.subtotal > 0);
  const assets = assetGroups.reduce((sum, group) => sum + group.subtotal, 0);
  const owed = -groups.filter((group) => group.subtotal < 0).reduce((sum, group) => sum + group.subtotal, 0);

  const Arrow = change >= 0 ? IconArrowUpRight : IconArrowDownRight;

  return (
    <section
      data-slot="account-balances"
      aria-label={data.title ?? "Accounts"}
      className={cn("@container/accounts flex min-w-0 flex-col gap-4 text-foreground", className)}
      {...props}
    >
      <div
        data-slot="account-balances-summary"
        className="grid min-w-0 gap-6 rounded-2xl border bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)] @3xl/accounts:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] @3xl/accounts:gap-8"
      >
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-[13px] text-muted-foreground">Total balance</h2>
            <p className="text-[32px] leading-9 font-medium tracking-tight tabular-nums">{money.format(total)}</p>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 font-medium tabular-nums",
                  change >= 0 ? "text-success" : "text-destructive",
                )}
              >
                <Arrow aria-hidden="true" size={14} stroke={2} />
                {change >= 0 ? "+" : "−"}
                {money.format(Math.abs(change))} ({percent.format(Math.abs(changeRatio))})
              </span>
              <span className="text-muted-foreground">vs. 30 days ago · {accounts.length} accounts</span>
            </p>
          </div>
          {totalHistory.length > 1 && (
            <Sparkline
              data={totalHistory}
              label="Total balance over the last 30 days"
              className="h-16 text-[var(--color-chart-1)]"
            />
          )}
        </div>

        <div
          data-slot="account-balances-allocation"
          className="flex min-w-0 items-center gap-5 border-t pt-5 @3xl/accounts:border-t-0 @3xl/accounts:border-l @3xl/accounts:pt-0 @3xl/accounts:pl-8"
        >
          <AllocationDonut
            groups={assetGroups.map((group) => ({ type: group.type, value: group.subtotal }))}
            total={assets}
            active={activeType}
            label={money.format(assets)}
          />
          <ul className="flex min-w-0 flex-1 flex-col gap-2" aria-label="Balance by account type">
            {assetGroups.map((group) => (
              <li
                key={group.type}
                tabIndex={0}
                onMouseEnter={() => setActiveType(group.type)}
                onMouseLeave={() => setActiveType(null)}
                onFocus={() => setActiveType(group.type)}
                onBlur={() => setActiveType(null)}
                className={cn(
                  "flex items-center gap-2 rounded-md text-[13px] outline-none transition-opacity duration-150 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                  activeType && activeType !== group.type && "opacity-45",
                )}
              >
                <span aria-hidden="true" className="size-2.5 shrink-0 rounded-[3px]" style={{ background: TYPE_COLOR[group.type] }} />
                <span className="min-w-0 flex-1 truncate text-muted-foreground">{TYPE_SHORT[group.type]}</span>
                <span className="tabular-nums">{money.format(group.subtotal)}</span>
                <span className="hidden w-12 text-right text-muted-foreground tabular-nums @md/accounts:inline">
                  {percent.format(group.subtotal / (assets || 1))}
                </span>
              </li>
            ))}
            {owed > 0 && (
              <li className="mt-1 flex items-center gap-2 border-t pt-2.5 text-[13px]">
                <span aria-hidden="true" className="size-2.5 shrink-0 rounded-[3px]" style={{ background: TYPE_COLOR.credit }} />
                <span className="min-w-0 flex-1 truncate text-muted-foreground">Credit owed</span>
                <span className="tabular-nums">−{money.format(owed)}</span>
                <span className="hidden w-12 @md/accounts:inline" />
              </li>
            )}
          </ul>
        </div>
      </div>

      <div
        data-slot="account-balances-list"
        className="flex min-w-0 flex-col rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 pb-4">
          <div className="min-w-0">
            <h3 className="text-[15px] font-medium">{data.title ?? "Connected accounts"}</h3>
            <p className="text-[13px] text-muted-foreground">
              {accounts.length} accounts at {new Set(accounts.map((account) => account.institution)).size} institutions
            </p>
          </div>
          {attention > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-warning/10 px-2.5 py-0.5 text-[12px] font-medium text-warning">
              <IconAlertTriangle aria-hidden="true" size={13} stroke={2} />
              {attention} need{attention === 1 ? "s" : ""} attention
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-0.5 text-[12px] font-medium text-success">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
              All synced
            </span>
          )}
        </header>

        {groups.map((group) => {
          const open = !collapsed[group.type];
          const panelId = `account-group-${group.type}`;
          return (
            <div key={group.type} data-slot="account-balances-group" className="border-t">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setCollapsed((current) => ({ ...current, [group.type]: open }))}
                onMouseEnter={() => group.subtotal > 0 && setActiveType(group.type)}
                onMouseLeave={() => setActiveType(null)}
                className="flex w-full items-center gap-2 bg-muted/40 px-5 py-2 text-left text-[12px] outline-none hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset dark:bg-white/[0.02] dark:hover:bg-white/[0.04]"
              >
                <IconChevronDown
                  aria-hidden="true"
                  size={14}
                  stroke={1.75}
                  className={cn(
                    "text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
                    !open && "-rotate-90",
                  )}
                />
                <span aria-hidden="true" className="size-2 rounded-[3px]" style={{ background: TYPE_COLOR[group.type] }} />
                <span className="font-medium">{TYPE_LABEL[group.type]}</span>
                <span className="text-muted-foreground tabular-nums">{group.items.length}</span>
                <span className="ml-auto font-medium tabular-nums">
                  {group.subtotal < 0 ? "−" : ""}
                  {money.format(Math.abs(group.subtotal))}
                </span>
              </button>
              {open && (
                <ul id={panelId} className="flex flex-col">
                  {group.items.map((account) => (
                    <AccountRow
                      key={account.id}
                      account={account}
                      money={money}
                      percent={percent}
                      onReconnect={() => reconnect(account.id)}
                    />
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function AccountRow({
  account,
  money,
  percent,
  onReconnect,
}: {
  account: ConnectedAccount & { status: AccountSyncStatus };
  money: Intl.NumberFormat;
  percent: Intl.NumberFormat;
  onReconnect: () => void;
}) {
  const [from, to] = TONES[account.tone ?? "blue"];
  const history = account.history ?? [];
  const start = history[0];
  const change = history.length > 1 ? account.balance - start : 0;
  const ratio = start ? change / Math.abs(start) : 0;
  // Balances are signed, so a rise is good for credit too: less is owed.
  const good = change >= 0;

  return (
    <li
      data-slot="account-balances-row"
      data-status={account.status}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2.5 border-t px-5 py-3.5 [grid-template-areas:'acct_balance'_'sync_spark'] first:border-t-0 @2xl/accounts:grid-cols-[minmax(0,1fr)_7.5rem_13.5rem_8.5rem] @2xl/accounts:[grid-template-areas:'acct_spark_sync_balance']"
    >
      <div className="flex min-w-0 items-center gap-3 [grid-area:acct]">
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-[9px] text-[11px] font-semibold tracking-wide text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.4),inset_0_0_0_1px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.12)] [text-shadow:0_1px_0_rgb(0_0_0/0.15)]"
          style={{ backgroundImage: `linear-gradient(180deg, ${from}, ${to})` }}
        >
          {account.initials ?? initialsOf(account.institution)}
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-[14px] font-medium">{account.name}</span>
          <span className="truncate text-[12px] text-muted-foreground">
            {account.institution}
            <span className="tabular-nums"> •• {account.mask}</span>
          </span>
        </div>
      </div>

      <div className="flex justify-end [grid-area:spark] @2xl/accounts:justify-start">
        {history.length > 1 && (
          <Sparkline
            data={history}
            label={`${account.name} balance over the last 30 days`}
            color={TYPE_COLOR[account.type]}
            endpoint={false}
            className="h-7 w-20 @sm/accounts:w-24 @2xl/accounts:w-full"
          />
        )}
      </div>

      <div className="flex min-w-0 items-center gap-2 text-[12px] [grid-area:sync]">
        <SyncState account={account} onReconnect={onReconnect} />
      </div>

      <div className="flex flex-col items-end text-right [grid-area:balance]">
        <span className="text-[15px] leading-5 font-medium tracking-tight tabular-nums">
          {account.balance < 0 ? "−" : ""}
          {money.format(Math.abs(account.balance))}
        </span>
        {history.length > 1 && (
          <span
            className={cn(
              "text-[12px] tabular-nums",
              change === 0 ? "text-muted-foreground" : good ? "text-success" : "text-destructive",
            )}
          >
            {change > 0 ? "+" : change < 0 ? "−" : ""}
            {percent.format(Math.abs(ratio))}
            <span className="text-muted-foreground"> 30d</span>
          </span>
        )}
      </div>
    </li>
  );
}

function SyncState({
  account,
  onReconnect,
}: {
  account: ConnectedAccount & { status: AccountSyncStatus };
  onReconnect: () => void;
}) {
  if (account.status === "syncing") {
    return (
      <span role="status" className="inline-flex items-center gap-1.5 text-muted-foreground">
        <IconLoader2 aria-hidden="true" size={14} stroke={1.75} className="animate-spin motion-reduce:animate-none" />
        Reconnecting…
      </span>
    );
  }
  if (account.status === "attention") {
    return (
      <>
        <span className="inline-flex min-w-0 items-center gap-1.5 text-warning" title={account.issue}>
          <IconAlertTriangle aria-hidden="true" size={14} stroke={1.75} className="shrink-0" />
          <span className="truncate">{account.issue ?? "Needs attention"}</span>
        </span>
        <button
          type="button"
          onClick={onReconnect}
          aria-label={`Reconnect ${account.name}`}
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border bg-card px-2.5 text-[12px] font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          <IconRefresh aria-hidden="true" size={13} stroke={1.75} />
          Reconnect
        </button>
      </>
    );
  }
  return (
    <span role="status" className="inline-flex items-center gap-1.5 text-muted-foreground">
      <span aria-hidden="true" className="relative grid size-3.5 place-items-center">
        <span className="size-1.5 rounded-full bg-success shadow-[0_0_0_3px_color-mix(in_oklab,var(--color-success)_18%,transparent)]" />
      </span>
      Synced {account.syncedAgo ?? "recently"}
    </span>
  );
}

function AllocationDonut({
  groups,
  total,
  active,
  label,
}: {
  groups: { type: AccountType; value: number }[];
  total: number;
  active: AccountType | null;
  label: string;
}) {
  const size = 112;
  const stroke = 12;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const gap = groups.length > 1 ? 3 : 0;
  let offset = 0;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-muted)" strokeWidth={stroke} />
        {groups.map((group) => {
          const length = (group.value / (total || 1)) * circumference;
          const dash = Math.max(0.5, length - gap);
          const element = (
            <circle
              key={group.type}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={TYPE_COLOR[group.type]}
              strokeWidth={active === group.type ? stroke + 3 : stroke}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
              className={cn(
                "transition-[opacity,stroke-width] duration-200 motion-reduce:transition-none",
                active && active !== group.type && "opacity-30",
              )}
            />
          );
          offset += length;
          return element;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[11px] text-muted-foreground">Assets</span>
        <span className="text-[13px] font-medium tabular-nums">{label}</span>
      </div>
    </div>
  );
}

/* Sample data --------------------------------------------------------------- */

/** A deterministic 30-day balance path from `start` to `end`, with a gentle wobble. */
function path(start: number, end: number, wobble: number, seed: number) {
  return Array.from({ length: 30 }, (_, i) => {
    const t = i / 29;
    const base = start + (end - start) * t;
    const noise =
      i === 0 || i === 29
        ? 0
        : (Math.sin(i * 0.42 + seed) * wobble + Math.sin(i * 0.19 + seed * 2.3) * wobble * 0.6) *
          Math.sin(Math.PI * t);
    return Math.round(base + noise);
  });
}

/** Fictional connected accounts for Acme Studio. Balances sum to the total; histories end at each balance. */
export const sampleAccountBalances: AccountBalancesData = {
  title: "Connected accounts",
  currency: "USD",
  accounts: [
    {
      id: "nw-operating",
      name: "Operating checking",
      institution: "Northwind Bank",
      tone: "blue",
      type: "operating",
      mask: "4821",
      balance: 184320,
      history: path(171900, 184320, 9000, 1),
      status: "synced",
      syncedAgo: "2m ago",
    },
    {
      id: "hb-payroll",
      name: "Payroll account",
      institution: "Harbor Bank",
      tone: "indigo",
      type: "operating",
      mask: "0937",
      balance: 42860,
      history: path(48200, 42860, 6000, 2),
      status: "synced",
      syncedAgo: "2m ago",
    },
    {
      id: "md-treasury",
      name: "Treasury reserve",
      institution: "Meridian Treasury",
      tone: "teal",
      type: "savings",
      mask: "7710",
      balance: 312400,
      history: path(309100, 312400, 400, 3),
      status: "synced",
      syncedAgo: "1h ago",
    },
    {
      id: "nw-tax",
      name: "Tax savings",
      institution: "Northwind Bank",
      tone: "blue",
      type: "savings",
      mask: "5562",
      balance: 41200,
      history: path(37200, 41200, 300, 4),
      status: "synced",
      syncedAgo: "2m ago",
    },
    {
      id: "lg-corporate",
      name: "Corporate card",
      institution: "Ledger Card",
      initials: "LC",
      tone: "violet",
      type: "credit",
      mask: "1184",
      balance: -18940,
      history: path(-14320, -18940, 2500, 5),
      status: "synced",
      syncedAgo: "14m ago",
    },
    {
      id: "hb-travel",
      name: "Travel card",
      institution: "Harbor Bank",
      tone: "indigo",
      type: "credit",
      mask: "6620",
      balance: -3215,
      history: path(-1980, -3215, 600, 6),
      status: "attention",
      issue: "Login expired",
    },
    {
      id: "tally",
      name: "Client payments",
      institution: "Tally Pay",
      tone: "lime",
      type: "processor",
      mask: "2207",
      balance: 23580,
      history: path(19400, 23580, 3500, 7),
      status: "synced",
      syncedAgo: "5m ago",
    },
    {
      id: "paypoint",
      name: "Store payouts",
      institution: "Paypoint",
      initials: "PP",
      tone: "orange",
      type: "processor",
      mask: "8813",
      balance: 6410,
      history: path(7050, 6410, 900, 8),
      status: "attention",
      issue: "Access revoked",
    },
  ],
};
