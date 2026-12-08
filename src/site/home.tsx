import { useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  IconArrowRight,
  IconArrowUpRight,
  IconBolt,
  IconBrandReact,
  IconBrandTailwind,
  IconCheck,
  IconCopy,
  IconCurrencyDollar,
  IconLayoutGrid,
  IconMoon,
  IconPalette,
  IconReceipt,
  IconSparkles,
  IconSun,
  IconTerminal2,
} from "@tabler/icons-react";
import { blockCount, cardCount, componentCount } from "./catalog";
import { Questions } from "./home-details";
import { Closing, Install, ThemeLab } from "./home-sections";
import { useStudio } from "./theme-studio";
import { ACCENT_PRESETS, onColor, themeVariables } from "./theme-tokens";
import pages from "@/data/workspace/pages.json";
import { AgentRun, sampleAgentRun } from "@/registry/overtrue/agent-run";
import { KpiTile, KpiTileGroup } from "@/registry/overtrue/kpi-tile";
import { CategoryTicks } from "@/registry/overtrue/category-ticks";
import { PairedBarChart } from "@/registry/overtrue/paired-bar-chart";
import { RunSteps } from "@/registry/overtrue/run-steps";
import { InferenceStats } from "@/registry/overtrue/inference-stats";
import { SegmentedControl } from "@/registry/overtrue/segmented-control";
import { StatRow } from "@/registry/overtrue/stat-row";
import {
  FinanceOverview,
  sampleFinanceOverview,
} from "@/registry/overtrue/finance-overview";
import {
  BudgetTracker,
  sampleBudgetTracker,
} from "@/registry/overtrue/budget-tracker";
import {
  RecurringPayments,
  sampleRecurringPayments,
} from "@/registry/overtrue/recurring-payments";
import { CashForecast, sampleCashForecast } from "@/registry/overtrue/cash-forecast";
import { HelpCenter, sampleHelpCenter } from "@/registry/overtrue/help-center";

const installCommand = "npx shadcn@latest add @overtrue/agent-run";

function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="hx-command"
      onClick={() => {
        void navigator.clipboard?.writeText(command);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      }}
      aria-label={copied ? "Command copied" : `Copy ${command}`}
    >
      <IconTerminal2 size={15} stroke={1.75} aria-hidden="true" />
      <code>{command}</code>
      <span className="hx-command-copy" aria-hidden="true">
        {copied ? <IconCheck size={14} stroke={2} /> : <IconCopy size={14} stroke={1.75} />}
      </span>
    </button>
  );
}

function Hero() {
  const { theme } = useStudio();
  return (
    <section className="hx-hero" aria-labelledby="home-title">
      <div className="hx-hero-copy">
        <Link className="hx-announcement" to="/components/agent-timeline">
          <span className="hx-announcement-tag">New</span>
          Agent timeline, context window and nine finance blocks
          <IconArrowRight size={13} aria-hidden="true" />
        </Link>
        <h1 id="home-title">
          The quiet craft of
          <br />
          <span>serious interfaces.</span>
        </h1>
        <p>
          {componentCount} components and {blockCount} blocks for dashboards,
          consoles and AI products. Copy the source into your app and keep every
          detail.
        </p>
        <div className="hx-actions">
          <Link className="hx-button is-primary" to="/components">
            Browse components <IconArrowRight size={16} aria-hidden="true" />
          </Link>
          <a className="hx-button" href="/workspace/">
            Open workspace <IconArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
        <CopyCommand command={installCommand} />
      </div>
      <div className="hx-stage-wrap">
        <div className="hx-stage-glow" aria-hidden="true" />
        <div
          className="hx-stage dark"
          style={themeVariables(theme, "dark")}
          role="region"
          aria-label="Live example: an agent run review"
        >
          <div className="hx-stage-bar" aria-hidden="true">
            <span />
            <span />
            <span />
            <em>acme.studio/agent-runs/RUN-4291</em>
          </div>
          <div className="hx-stage-body">
            <AgentRun data={sampleAgentRun} />
          </div>
        </div>
        <p className="hx-stage-caption">
          <span className="live-dot" /> A real block, not a screenshot. Replay
          the run, hover a step, approve the fix.
          <Link to="/blocks/agent-run">
            View source <IconArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </p>
      </div>
    </section>
  );
}

function Proof() {
  return (
    <section className="hx-proof" aria-label="What is included">
      <StatRow
        items={[
          { label: "Components", value: componentCount, hint: "Metrics, charts, AI, forms" },
          { label: "Composed blocks", value: blockCount, hint: "Finance, ops, AI, settings" },
          { label: "Workspace pages", value: pages.length, hint: "One coherent product" },
          { label: "Card patterns", value: cardCount, hint: "Extracted from real pages" },
        ]}
      />
      <div className="hx-stack" aria-label="Built with">
        <span>
          <IconBrandReact size={16} stroke={1.75} aria-hidden="true" /> React 19
        </span>
        <span>
          <IconBrandTailwind size={16} stroke={1.75} aria-hidden="true" /> Tailwind CSS v4
        </span>
        <span>
          <IconLayoutGrid size={16} stroke={1.75} aria-hidden="true" /> shadcn registry
        </span>
        <span>
          <IconBolt size={16} stroke={1.75} aria-hidden="true" /> No chart dependency for new parts
        </span>
      </div>
    </section>
  );
}

function Tile({
  title,
  description,
  href,
  className,
  children,
}: {
  title: string;
  description: string;
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <article className={`hx-tile ${className ?? ""}`}>
      <div className="hx-tile-stage">{children}</div>
      <div className="hx-tile-copy">
        <h3>{title}</h3>
        <p>{description}</p>
        <Link to={href} aria-label={`${title}: view component`}>
          View <IconArrowUpRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

const cash = [
  [18, 11], [24, 14], [21, 16], [30, 15], [27, 19], [36, 18],
  [33, 21], [41, 22], [38, 20], [46, 25], [43, 24], [52, 27],
].map(([inflow, outflow], index) => ({
  label: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][index],
  values: { inflow: inflow * 1000, outflow: outflow * 1000 },
}));

function AccentPicker() {
  const { theme, setTheme } = useStudio();
  return (
    <div className="hx-accent-picker">
      <div className="hx-accents" role="group" aria-label="Accent color">
        {ACCENT_PRESETS.map((item) => (
          <button
            type="button"
            key={item.name}
            title={item.name}
            aria-label={`${item.name} accent`}
            aria-pressed={theme.accent === item.value}
            style={{ "--swatch": item.value, color: onColor(item.value) } as CSSProperties}
            onClick={() => setTheme((current) => ({ ...current, accent: item.value }))}
          >
            {theme.accent === item.value && <IconCheck size={12} stroke={3} />}
          </button>
        ))}
      </div>
      <div className="hx-accent-sample">
        <span className="hx-accent-chip">
          <IconPalette size={14} aria-hidden="true" />
          {ACCENT_PRESETS.find((item) => item.value === theme.accent)?.name ?? "Custom"}
        </span>
        <span className="hx-accent-bar" aria-hidden="true">
          {Array.from({ length: 18 }, (_, index) => (
            <i key={index} style={{ opacity: 0.25 + (index / 18) * 0.75 }} />
          ))}
        </span>
      </div>
    </div>
  );
}

function Bento() {
  const [range, setRange] = useState("30d");
  return (
    <section className="hx-band" aria-labelledby="bento-title">
      <div className="hx-heading">
        <p className="hx-eyebrow">Components</p>
        <h2 id="bento-title">Built for the details you notice later.</h2>
        <p>
          Tabular numbers, hairline borders, keyboard paths and calm motion.
          Every piece reads only semantic tokens, so it follows your theme.
        </p>
      </div>
      <div className="hx-bento">
        <Tile
          className="is-wide"
          title="KPI tile"
          description="Headline figures with a quiet footer for the change and its context."
          href="/components/kpi-tile"
        >
          <KpiTileGroup className="hx-kpis">
            <KpiTile
              label="Available funds"
              value="$412,800"
              icon={<IconCurrencyDollar stroke={2} />}
              tone="blue"
              change={0.097}
              note="Across 4 accounts"
            />
            <KpiTile
              label="Monthly expenses"
              value="$171,250"
              icon={<IconReceipt stroke={2} />}
              tone="amber"
              change={-0.007}
              invert
              note="97% of plan"
            />
          </KpiTileGroup>
        </Tile>
        <Tile
          title="Category ticks"
          description="A breakdown with texture. Hover a category to isolate it."
          href="/components/category-ticks"
        >
          <CategoryTicks
            title="Spending"
            total="$12,480"
            totalLabel="This month"
            ticks={36}
            items={[
              { id: "ops", label: "Operations", value: 6990, color: "var(--color-chart-1)" },
              { id: "payroll", label: "Payroll", value: 2246, color: "var(--color-chart-4)" },
              { id: "marketing", label: "Marketing", value: 1747, color: "var(--color-chart-2)" },
              { id: "other", label: "Other", value: 1497 },
            ]}
          />
        </Tile>
        <Tile
          title="Paired bar chart"
          description="Two series, one plot, no chart library. Arrow keys move between months."
          href="/components/paired-bar-chart"
        >
          <PairedBarChart
            title="Cash position"
            series={[
              { key: "inflow", label: "Cash in" },
              { key: "outflow", label: "Cash out" },
            ]}
            data={cash}
            valueFormatter={(value) => `$${Math.round(value / 1000)}k`}
            height={170}
          />
        </Tile>
        <Tile
          title="Run steps"
          description="What an agent did, what failed, and the decision it needs from you."
          href="/components/run-steps"
        >
          <RunSteps
            summary="The spike started after v2.41 changed the pool size."
            steps={[
              { id: "a", title: "Read deploy history", status: "done", meta: "2.6s" },
              { id: "b", title: "Search Sentry", status: "error", meta: "Timed out" },
              { id: "c", title: "Query p95 by region", status: "done", meta: "24 rows" },
            ]}
            actions={
              <>
                <button type="button" className="hx-mini-button">
                  Deny
                </button>
                <button type="button" className="hx-mini-button is-primary">
                  <IconCheck size={14} stroke={2} /> Approve
                </button>
              </>
            }
          />
        </Tile>
        <Tile
          title="Segmented control and stat row"
          description="Native-feeling controls and figures that wrap gracefully."
          href="/components/segmented-control"
        >
          <div className="hx-controls-demo">
            <SegmentedControl
              aria-label="Range"
              value={range}
              onValueChange={setRange}
              options={[
                { value: "7d", label: "7 days" },
                { value: "30d", label: "30 days" },
                { value: "90d", label: "90 days" },
              ]}
            />
            <StatRow
              size="sm"
              items={
                range === "7d"
                  ? [
                      { label: "First token", value: "390", unit: "ms" },
                      { label: "Speed", value: "91", unit: "tok/s" },
                      { label: "Cost", value: "$4.10" },
                    ]
                  : range === "30d"
                    ? [
                        { label: "First token", value: "420", unit: "ms" },
                        { label: "Speed", value: "86", unit: "tok/s" },
                        { label: "Cost", value: "$16.40" },
                      ]
                    : [
                        { label: "First token", value: "455", unit: "ms" },
                        { label: "Speed", value: "82", unit: "tok/s" },
                        { label: "Cost", value: "$47.90" },
                      ]
              }
            />
          </div>
        </Tile>
        <Tile
          className="is-wide"
          title="One accent, every component"
          description="Pick a color. Charts, focus rings and highlights on this page follow it."
          href="/docs/design"
        >
          <AccentPicker />
        </Tile>
        <Tile
          title="Inference stats"
          description="Latency, throughput and cost, with tokens split by kind."
          href="/components/inference-stats"
        >
          <InferenceStats
            icon={<IconSparkles className="text-[#d97757]" />}
            model="Claude Opus 5.5"
            caption="Final answer"
            stats={[
              { label: "First token", value: "420 ms" },
              { label: "Speed", value: "86 tok/s" },
            ]}
            usage={[
              { id: "input", label: "Input", value: 26_900, color: "var(--color-chart-1)" },
              { id: "cached", label: "Cached", value: 22_100, color: "var(--color-chart-4)" },
              { id: "output", label: "Output", value: 9_200, color: "color-mix(in oklab, var(--color-muted-foreground) 60%, transparent)" },
            ]}
          />
        </Tile>
      </div>
      <div className="hx-band-footer">
        <Link to="/components">
          Explore all {componentCount} components <IconArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

const showcase = [
  {
    value: "finance",
    label: "Finance",
    href: "/blocks/finance-overview",
    render: () => <FinanceOverview data={sampleFinanceOverview} />,
  },
  {
    value: "budgets",
    label: "Budgets",
    href: "/blocks/budget-tracker",
    render: () => <BudgetTracker data={sampleBudgetTracker} />,
  },
  {
    value: "forecast",
    label: "Forecast",
    href: "/blocks/cash-forecast",
    render: () => <CashForecast data={sampleCashForecast} />,
  },
  {
    value: "recurring",
    label: "Recurring",
    href: "/blocks/recurring-payments",
    render: () => <RecurringPayments data={sampleRecurringPayments} />,
  },
  {
    value: "help",
    label: "Help center",
    href: "/blocks/help-center",
    render: () => <HelpCenter data={sampleHelpCenter} />,
  },
];

function Blocks() {
  const [active, setActive] = useState(showcase[0].value);
  const current = showcase.find((item) => item.value === active) ?? showcase[0];
  return (
    <section className="hx-band" aria-labelledby="blocks-title">
      <div className="hx-heading">
        <p className="hx-eyebrow">Blocks</p>
        <h2 id="blocks-title">Whole screens, ready to adapt.</h2>
        <p>
          {blockCount} composed blocks with data that reconciles across panels.
          Install one, then change the fields, layout and actions.
        </p>
      </div>
      <div className="hx-showcase">
        <div className="hx-showcase-bar">
          <SegmentedControl
            aria-label="Choose a block"
            value={active}
            onValueChange={setActive}
            options={showcase.map(({ value, label }) => ({ value, label }))}
          />
          <Link to={current.href}>
            Source & install <IconArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <div className="hx-window">
          <div className="hx-window-bar" aria-hidden="true">
            <span />
            <span />
            <span />
            <em>acme.studio/{current.value}</em>
          </div>
          <div className="hx-window-body" key={current.value}>
            {current.render()}
          </div>
        </div>
      </div>
      <div className="hx-band-footer">
        <Link to="/blocks">
          Browse all {blockCount} blocks <IconArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function ModeNote() {
  return (
    <p className="hx-mode-note">
      <IconSun size={14} aria-hidden="true" />
      <IconMoon size={14} aria-hidden="true" />
      Every component ships light and dark.
    </p>
  );
}

export function Home() {
  const { theme } = useStudio();
  return (
    <main className="home-lab hx">
      <Hero />
      <Proof />
      <Bento />
      <Blocks />
      <div className="home-extension hx-extension">
        <ThemeLab />
        <Install theme={theme} />
        <ModeNote />
        <Questions />
        <Closing />
      </div>
    </main>
  );
}
