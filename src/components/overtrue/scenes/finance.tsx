import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FinanceOverview,
  sampleFinanceOverview,
} from "@/registry/overtrue/finance-overview";
import {
  SpendingAnalysis,
  sampleSpendingAnalysis,
} from "@/registry/overtrue/spending-analysis";
import { CashForecast, sampleCashForecast } from "@/registry/overtrue/cash-forecast";
import {
  BudgetTracker,
  sampleBudgetTracker,
} from "@/registry/overtrue/budget-tracker";
import { GoalProgress, sampleGoalProgress } from "@/registry/overtrue/goal-progress";
import {
  AccountBalances,
  sampleAccountBalances,
} from "@/registry/overtrue/account-balances";
import {
  RecurringPayments,
  sampleRecurringPayments,
} from "@/registry/overtrue/recurring-payments";
import { HelpCenter, sampleHelpCenter } from "@/registry/overtrue/help-center";
import { Scene } from "./shared";

const financeTabs = [
  ["/finance", "Overview"],
  ["/spending", "Spending"],
  ["/forecast", "Forecast"],
  ["/budgets", "Budgets"],
  ["/goals", "Goals"],
  ["/accounts", "Accounts"],
  ["/recurring", "Recurring"],
] as const;

function FinanceTabs({ current }: { current: string }) {
  return (
    <div className="scene-page-tabs">
      {financeTabs.map(([to, label]) =>
        to === current ? (
          <span key={to} aria-current="page">
            {label}
          </span>
        ) : (
          <Link key={to} to={to}>
            {label}
          </Link>
        ),
      )}
      <span className="scene-tabs-context">November 2026 · USD</span>
    </div>
  );
}

function FinancePage({
  id,
  path,
  title,
  description,
  children,
}: {
  id: string;
  path: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Scene id={id} eyebrow="Finance" title={title} description={description}>
      <FinanceTabs current={path} />
      {children}
    </Scene>
  );
}

/** The finance overview block carries its own greeting, so it skips the scene heading. */
export default function Finance() {
  const [exported, setExported] = useState<string | null>(null);
  return (
    <div data-workspace-page="finance" className="pn-page-wrapper scene">
      <div className="pn-container-xl">
        <h1 className="sr-only">Finance overview</h1>
        <FinanceTabs current="/finance" />
        <FinanceOverview
          data={sampleFinanceOverview}
          onExport={(period) => setExported(`${period.label.toLowerCase()} (${period.range})`)}
        />
        {exported && (
          <p className="scene-finance-note" role="status">
            Prepared the {exported} report. Nothing leaves this browser in the demo.
          </p>
        )}
      </div>
    </div>
  );
}

export function Spending() {
  return (
    <FinancePage
      id="spending"
      path="/spending"
      title="Spending analysis"
      description="Where the studio's money goes, against plan, by vendor and category."
    >
      <SpendingAnalysis data={sampleSpendingAnalysis} />
    </FinancePage>
  );
}

export function Forecast() {
  return (
    <FinancePage
      id="forecast"
      path="/forecast"
      title="Cash forecast"
      description="Six months of projected cash, with scenarios and the events that move them."
    >
      <CashForecast data={sampleCashForecast} />
    </FinancePage>
  );
}

export function Budgets() {
  return (
    <FinancePage
      id="budgets"
      path="/budgets"
      title="Budgets"
      description="Monthly limits by category, with pace and early warnings."
    >
      <BudgetTracker data={sampleBudgetTracker} />
    </FinancePage>
  );
}

export function Goals() {
  return (
    <FinancePage
      id="goals"
      path="/goals"
      title="Financial goals"
      description="Reserves and funds the studio is building, and whether they land on time."
    >
      <GoalProgress data={sampleGoalProgress} />
    </FinancePage>
  );
}

export function Accounts() {
  return (
    <FinancePage
      id="accounts"
      path="/accounts"
      title="Accounts"
      description="Every connected bank, card and payment processor in one place."
    >
      <AccountBalances data={sampleAccountBalances} />
    </FinancePage>
  );
}

export function Recurring() {
  return (
    <FinancePage
      id="recurring"
      path="/recurring"
      title="Recurring payments"
      description="Subscriptions and bills, what's due next, and where to save."
    >
      <RecurringPayments data={sampleRecurringPayments} />
    </FinancePage>
  );
}

export function Help() {
  return (
    <Scene
      id="help-center"
      eyebrow="Support"
      title="Help center"
      description="Guides, answers and a direct line to the Acme Studio team."
    >
      <HelpCenter data={sampleHelpCenter} />
    </Scene>
  );
}
