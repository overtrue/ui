import { NavLink } from "react-router-dom";
import {
  RevenueOverview,
  sampleRevenue,
} from "@/registry/overtrue/revenue-overview";
import { ModelUsage, sampleModelUsage } from "@/registry/overtrue/model-usage";
import { AnalyticsOverview } from "@/registry/overtrue/analytics-overview";
import { CohortGrid } from "@/registry/overtrue/cohort-grid";
import { ResourceProgress } from "@/registry/overtrue/resource-progress";
import { DetailList } from "@/registry/overtrue/detail-list";
import { useState } from "react";
import { KpiTile, KpiTileGroup } from "@/registry/overtrue/kpi-tile";
import { SegmentedControl } from "@/registry/overtrue/segmented-control";
import { CategoryTicks } from "@/registry/overtrue/category-ticks";
import { StatRow } from "@/registry/overtrue/stat-row";
import {
  IconCalendarStats,
  IconChartLine,
  IconCoin,
  IconDatabase,
  IconTrendingUp,
  IconUserCheck,
  IconUsers,
  IconAlertTriangle,
  IconGauge,
  IconSparkles,
} from "@tabler/icons-react";
import { Go, Scene, SceneCard, Action, DownloadButton } from "./shared";

function ReportNavigation() {
  return (
    <nav className="scene-page-tabs" aria-label="Reports">
      <NavLink end to="/charts">
        Acquisition
      </NavLink>
      <NavLink end to="/charts-advanced">
        Retention
      </NavLink>
      <NavLink end to="/revenue">
        Revenue
      </NavLink>
      <NavLink end to="/ai-usage">
        AI usage
      </NavLink>
    </nav>
  );
}

export function Acquisition() {
  return (
    <Scene
      id="charts"
      eyebrow="Reports"
      title="Website performance"
      description="From first visit to subscription across the client portal."
      meta={
        <>
          <span>
            <IconChartLine size={15} stroke={1.75} />
            Client portal analytics
          </span>
          <span>
            <IconDatabase size={15} stroke={1.75} />
            Demo portal events
          </span>
        </>
      }
    >
      <ReportNavigation />
      <AnalyticsOverview className="scene-embed" />
      <div className="scene-report-footnote">
        <span>Reporting source · Demo portal events</span>
        <Go to="/charts-advanced">Explore retention</Go>
      </div>
    </Scene>
  );
}

export function Retention() {
  const [mode, setMode] = useState("Retention %");
  const [selected, setSelected] = useState(
    "Select a cohort cell to inspect its retained subscribers.",
  );
  const cohorts = sampleRevenue.retention.cohorts;
  const avgAt = (index: number) => {
    const reached = cohorts.filter((c) => c.values[index] != null);
    const base = reached.reduce((sum, c) => sum + c.size, 0);
    return (
      reached.reduce((sum, c) => sum + c.size * (c.values[index] ?? 0), 0) /
      (base || 1)
    );
  };
  const subscribers = cohorts.reduce((sum, c) => sum + c.size, 0);
  const newest = cohorts[cohorts.length - 1];
  const previous = cohorts[cohorts.length - 2];
  const m1Latest = cohorts[cohorts.length - 2]?.values[1] ?? 0;
  const m1First = cohorts[0]?.values[1] ?? 0;
  return (
    <Scene
      id="charts-advanced"
      eyebrow="Reports"
      title="Subscriber retention"
      description="Understand how long subscribers stay after their first month."
      meta={
        <>
          <span>
            <IconCalendarStats size={15} stroke={1.75} />
            Apr – Sep 2026
          </span>
          <span>
            <IconUsers size={15} stroke={1.75} />
            {subscribers.toLocaleString("en-US")} subscribers in{" "}
            {cohorts.length} cohorts
          </span>
        </>
      }
      actions={
        <DownloadButton
          name="subscriber-cohorts"
          rows={[
            ["Cohort", "Subscribers", "Retention by month"],
            ...cohorts.map((c) => [
              c.label,
              String(c.size),
              c.values
                .map((v) =>
                  v === null ? "Pending" : `${Math.round(v * 100)}%`,
                )
                .join(" / "),
            ]),
          ]}
        />
      }
    >
      <ReportNavigation />
      <KpiTileGroup>
        <KpiTile
          label="Month-1 retention"
          value={`${(avgAt(1) * 100).toFixed(1)}%`}
          icon={<IconUserCheck stroke={2} />}
          tone="blue"
          delta={`+${Math.round((m1Latest - m1First) * 100)} pts`}
          sentiment="positive"
          note="Aug vs. Apr cohort"
        />
        <KpiTile
          label="Month-3 retention"
          value={`${(avgAt(3) * 100).toFixed(1)}%`}
          icon={<IconTrendingUp stroke={2} />}
          tone="teal"
          delta={`${cohorts.filter((c) => c.values[3] != null).length} cohorts`}
          sentiment="neutral"
          note="Weighted by cohort size"
        />
        <KpiTile
          label="Newest cohort"
          value={newest.size.toLocaleString("en-US")}
          icon={<IconUsers stroke={2} />}
          tone="violet"
          change={(newest.size - previous.size) / previous.size}
          note={`${newest.label} signups`}
        />
        <KpiTile
          label="Month-5 retention"
          value={`${Math.round(avgAt(5) * 100)}%`}
          icon={<IconChartLine stroke={2} />}
          tone="amber"
          delta="1 cohort"
          sentiment="neutral"
          note="Only April has reached M5"
        />
      </KpiTileGroup>
      <CohortGrid
        title="Monthly signup cohorts"
        description="Each row follows the subscribers who joined in that month."
        cohorts={cohorts}
        periods={sampleRevenue.retention.periods}
        mode={mode === "Retention %" ? "percent" : "count"}
        unit="subscribers"
        actions={
          <SegmentedControl
            aria-label="Cell values"
            value={mode}
            onValueChange={setMode}
            options={[
              { value: "Retention %", label: "Retention %" },
              { value: "Subscriber count", label: "Subscribers" },
            ]}
          />
        }
        onCellSelect={(cell) =>
          setSelected(
            `${cell.label} · ${cell.period}: ${cell.retained?.toLocaleString() ?? "No"} retained subscribers of ${cell.base.toLocaleString()}.`,
          )
        }
      />
      <div className="scene-grid-two scene-report-context">
        <SceneCard
          title="Cohort detail"
          description="Select a cell in the grid to inspect it."
        >
          <p role="status" className="di-callout">
            {selected}
          </p>
          <DetailList
            items={[
              {
                id: "definition",
                label: "Active subscriber",
                value: "Paid subscription in the month",
              },
              {
                id: "cohort",
                label: "Cohort start",
                value: "First paid subscription",
              },
              {
                id: "pending",
                label: "Blank cells",
                value: "Period not reached yet",
              },
            ]}
          />
        </SceneCard>
        <SceneCard
          title="Read the pattern"
          description="Compare the same month down each column."
        >
          <StatRow
            size="sm"
            className="di-stat-3"
            items={cohorts.slice(0, 3).map((c, i) => ({
              label: `${c.label} · M1`,
              value: `${Math.round((c.values[1] ?? 0) * 100)}%`,
              delta: i
                ? `+${Math.round(((c.values[1] ?? 0) - (cohorts[i - 1].values[1] ?? 0)) * 100)} pt`
                : undefined,
              trend: i ? ("up" as const) : undefined,
            }))}
          />
          <p className="di-footnote">
            Each newer cohort keeps a little more of its subscribers after the
            first month. Later months have fewer completed cohorts, so read the
            right-hand columns with care.
          </p>
          <Go to="/revenue">View revenue movement</Go>
        </SceneCard>
      </div>
    </Scene>
  );
}

export function Revenue() {
  return (
    <Scene
      id="revenue"
      eyebrow="Reports"
      title="Revenue report"
      description="Monthly subscription performance for the September close."
      meta={
        <>
          <span>
            <IconCalendarStats size={15} stroke={1.75} />
            September 2026
          </span>
          <span>
            <IconCoin size={15} stroke={1.75} />
            USD
          </span>
          <span>
            <IconDatabase size={15} stroke={1.75} />
            Sample subscription ledger
          </span>
        </>
      }
      actions={
        <DownloadButton
          name="revenue-summary"
          rows={[
            ["Metric", "Value"],
            ...sampleRevenue.metrics.map((metric) => [
              metric.label,
              String(metric.value),
            ]),
          ]}
        />
      }
    >
      <ReportNavigation />
      <RevenueOverview
        className="scene-embed"
        data={{ ...sampleRevenue, title: "Subscriptions" }}
      />
      <div className="scene-report-footnote">
        <span>USD · Sample subscription ledger · September close</span>
        <Go to="/pay">Review invoices</Go>
      </div>
    </Scene>
  );
}

export function AiUsage() {
  const [tab, setTab] = useState("Usage");
  const [budget, setBudget] = useState("15000");
  const [savedBudget, setSavedBudget] = useState(15000);
  const [notice, setNotice] = useState("");
  const models = sampleModelUsage.models;
  const spend = models.reduce((sum, model) => sum + model.cost, 0);
  const requests = models.reduce((sum, model) => sum + model.requests, 0);
  const used = spend / savedBudget;
  const usd = (value: number) =>
    "$" + value.toLocaleString("en-US", { maximumFractionDigits: 0 });
  return (
    <Scene
      id="ai-usage"
      eyebrow="Reports"
      title="AI usage & cost"
      description="Requests, token usage, and monthly spend for the studio assistant."
      meta={
        <>
          <span>
            <IconCalendarStats size={15} stroke={1.75} />
            {sampleModelUsage.period}
          </span>
          <span>
            <IconSparkles size={15} stroke={1.75} />
            {models.length} models
          </span>
          <span>
            <IconCoin size={15} stroke={1.75} />
            {usd(spend)} of {usd(savedBudget)} budget
          </span>
        </>
      }
      actions={
        <DownloadButton
          name="model-usage"
          rows={[
            ["Model", "Requests", "Input tokens", "Output tokens", "Cost"],
            ...models.map((model) => [
              model.label,
              String(model.requests),
              String(model.inputTokens),
              String(model.outputTokens),
              String(model.cost),
            ]),
          ]}
        />
      }
    >
      <ReportNavigation />
      <div className="di-report-toolbar">
        <SegmentedControl
          aria-label="View"
          value={tab}
          onValueChange={setTab}
          options={[
            { value: "Usage", label: "Usage" },
            { value: "Budget controls", label: "Budget controls" },
          ]}
        />
        <div
          className="di-budget-chip"
          data-warn={used >= 0.9 || undefined}
          role="meter"
          aria-label="Monthly budget used"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(used * 100)}
        >
          <span>Monthly budget</span>
          <i aria-hidden="true">
            <b style={{ width: `${Math.min(100, used * 100)}%` }} />
          </i>
          <strong>{Math.round(used * 100)}%</strong>
        </div>
      </div>
      {tab === "Usage" ? (
        <ModelUsage className="scene-embed" data={sampleModelUsage} />
      ) : (
        <>
          <KpiTileGroup>
            <KpiTile
              label="Spend this month"
              value={usd(spend)}
              icon={<IconCoin stroke={2} />}
              tone="blue"
              change={-0.082}
              invert
              note="vs. previous period"
            />
            <KpiTile
              label="Budget remaining"
              value={usd(Math.max(0, savedBudget - spend))}
              icon={<IconGauge stroke={2} />}
              tone={used >= 0.9 ? "amber" : "teal"}
              delta={`${Math.round(used * 100)}% used`}
              sentiment={
                used >= 1 ? "negative" : used >= 0.9 ? "neutral" : "positive"
              }
              note={`of ${usd(savedBudget)}`}
            />
            <KpiTile
              label="Cost per 1k requests"
              value={`$${((spend / requests) * 1000).toFixed(2)}`}
              icon={<IconChartLine stroke={2} />}
              tone="violet"
              change={-0.243}
              invert
              note="After routing changes"
            />
            <KpiTile
              label="Warning threshold"
              value="90%"
              icon={<IconAlertTriangle stroke={2} />}
              tone="amber"
              delta={used >= 0.9 ? "Reached" : "Not reached"}
              sentiment={used >= 0.9 ? "neutral" : "positive"}
              note="Admins are notified"
            />
          </KpiTileGroup>
          <div className="scene-product-grid">
            <div className="scene-product-primary">
              <CategoryTicks
                title="Spend by model"
                description="Where this month's budget went."
                total={usd(spend)}
                totalLabel={sampleModelUsage.period}
                items={models.map((model) => ({
                  id: model.id,
                  label: model.label,
                  value: Math.round(model.cost),
                  color: model.color,
                }))}
                valueFormatter={usd}
              />
              <SceneCard
                title="How the warning works"
                description="A soft limit for the studio assistant"
              >
                <p className="di-footnote di-footnote-top">
                  The warning appears when reported spend reaches the threshold.
                  This preview does not restrict live API traffic.
                </p>
                <DetailList
                  items={[
                    {
                      id: "period",
                      label: "Reset period",
                      value: "Calendar month",
                    },
                    {
                      id: "owner",
                      label: "Budget owner",
                      value: "Workspace admins",
                    },
                    { id: "currency", label: "Billing currency", value: "USD" },
                  ]}
                />
              </SceneCard>
            </div>
            <aside className="scene-product-aside">
              <SceneCard
                title="Monthly spend limit"
                description="Set the warning threshold for the studio assistant."
              >
                <form
                  className="scene-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSavedBudget(Number(budget));
                    setNotice(
                      "Budget warning threshold saved in this preview.",
                    );
                  }}
                >
                  <label>
                    Budget in USD
                    <input
                      type="number"
                      required
                      min={1}
                      step={1}
                      value={budget}
                      onChange={(e) => {
                        setBudget(e.target.value);
                        setNotice("");
                      }}
                    />
                  </label>
                  <ResourceProgress
                    label="Spend this month"
                    value={spend}
                    max={savedBudget}
                    valueLabel={`${usd(spend)} of ${usd(savedBudget)}`}
                  />
                  <Action type="submit" primary>
                    Save budget
                  </Action>
                  <p role="status">{notice}</p>
                </form>
              </SceneCard>
            </aside>
          </div>
        </>
      )}
    </Scene>
  );
}
