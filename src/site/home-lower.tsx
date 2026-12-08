import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  IconArrowRight,
  IconArrowUpRight,
  IconBrandGithub,
  IconCheck,
  IconChevronDown,
  IconFolder,
  IconCurrencyDollar,
  IconUsers,
} from "@tabler/icons-react";
import workspacePages from "@/data/workspace/pages.json";
import { NumberTicker } from "@/registry/overtrue/number-ticker";
import { KpiTile, KpiTileGroup } from "@/registry/overtrue/kpi-tile";
import { PairedBarChart } from "@/registry/overtrue/paired-bar-chart";
import { TaskList } from "@/registry/overtrue/task-list";
import { SegmentedControl } from "@/registry/overtrue/segmented-control";
import { blockCount, cardCount, componentCount } from "./catalog";
import { CopyButton, HighlightedCode } from "./code";
import { exampleCode, useRunningTotal } from "./home-sections";
import { ContrastControl, useStudio } from "./theme-studio";
import { ACCENT_PRESETS, exportCss, onColor, themeVariables } from "./theme-tokens";

const installCommand = (name: string) =>
  `npx shadcn@latest add ${window.location.origin}/r/${name}.json`;

const radii = [
  { name: "Sharp", value: 2 },
  { name: "Default", value: 8 },
  { name: "Round", value: 16 },
];

const quarter = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, index) => ({
  label,
  values: {
    booked: [42, 48, 45, 56, 61, 68][index] * 1000,
    cost: [26, 29, 27, 31, 33, 35][index] * 1000,
  },
}));

function Heading({
  eyebrow,
  title,
  children,
  id,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  id: string;
}) {
  return (
    <div className="hx-heading">
      <p className="hx-eyebrow">{eyebrow}</p>
      <h2 id={id}>{title}</h2>
      <p>{children}</p>
    </div>
  );
}

export function ThemeSection() {
  const { theme, setTheme } = useStudio();
  const [tasks, setTasks] = useState([
    { id: "accent", title: "Pick an accent", due: "Done", done: true },
    { id: "radius", title: "Choose a corner radius", due: "Next", done: false },
    { id: "export", title: "Export the tokens", due: "Then ship", done: false },
  ]);
  const accentName =
    ACCENT_PRESETS.find((preset) => preset.value === theme.accent.toLowerCase())?.name ??
    "Custom";
  return (
    <section className="hx-band" aria-labelledby="theme-title">
      <Heading eyebrow="Theming" title="One accent. Every detail follows." id="theme-title">
        Choose an accent, a corner radius and a contrast level. The preview and every component
        on this site follow, and you can export the tokens for your own globals.css.
      </Heading>
      <div className="hx-theme">
        <div className="hx-theme-controls">
          <fieldset>
            <legend>
              Accent <output>{accentName}</output>
            </legend>
            <div className="hx-theme-swatches">
              {ACCENT_PRESETS.map((item) => {
                const active = item.value === theme.accent.toLowerCase();
                return (
                  <button
                    key={item.name}
                    type="button"
                    aria-pressed={active}
                    aria-label={item.name}
                    title={item.name}
                    style={{ background: item.value, color: onColor(item.value) }}
                    onClick={() => setTheme((current) => ({ ...current, accent: item.value }))}
                  >
                    {active && <IconCheck size={13} stroke={3} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <fieldset>
            <legend>
              Radius <output>{theme.radius}px</output>
            </legend>
            <SegmentedControl
              fullWidth
              aria-label="Corner radius"
              value={String(theme.radius)}
              onValueChange={(value) =>
                setTheme((current) => ({ ...current, radius: Number(value) }))
              }
              options={radii.map((item) => ({ value: String(item.value), label: item.name }))}
            />
          </fieldset>
          <div className="hx-theme-contrast">
            <ContrastControl />
          </div>
          <div className="hx-theme-export">
            <span>
              Export theme
              <small>oklch variables for globals.css</small>
            </span>
            <CopyButton text={exportCss(theme)} label="Copy theme CSS" />
          </div>
        </div>
        <div className="hx-window hx-theme-preview">
          <div className="hx-window-bar" aria-hidden="true">
            <span />
            <span />
            <span />
            <em>Live preview · {accentName} · {theme.radius}px</em>
          </div>
          <div className="hx-window-body hx-theme-canvas">
            <KpiTileGroup columns={3}>
              <KpiTile
                label="Revenue"
                value="$36,800"
                icon={<IconCurrencyDollar stroke={2} />}
                tone="blue"
                change={0.128}
                note="vs. last month"
              />
              <KpiTile
                label="Active projects"
                value="12"
                icon={<IconFolder stroke={2} />}
                tone="violet"
                delta="+3"
                sentiment="positive"
                note="this month"
              />
              <KpiTile
                label="Team allocation"
                value="82%"
                icon={<IconUsers stroke={2} />}
                tone="teal"
                delta="14h free"
                sentiment="positive"
                note="this week"
              />
            </KpiTileGroup>
            <div className="hx-theme-grid">
              <PairedBarChart
                title="Booked vs. cost"
                description="Second half of 2026"
                series={[
                  { key: "booked", label: "Booked" },
                  { key: "cost", label: "Cost" },
                ]}
                data={quarter}
                valueFormatter={(value) => `$${Math.round(value / 1000)}k`}
                height={168}
                barWidth={8}
              />
              <TaskList
                title="Make it yours"
                tasks={tasks}
                onTaskChange={(id, done) =>
                  setTasks((current) =>
                    current.map((task) => (task.id === id ? { ...task, done } : task)),
                  )
                }
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function InstallSection() {
  const { theme } = useStudio();
  const total = useRunningTotal();
  const steps = [
    {
      title: "Set up shadcn/ui",
      text: "React, TypeScript and Tailwind CSS v4. Skip this if your app already has it.",
      command: "npx shadcn@latest init",
      label: "Copy init command",
    },
    {
      title: "Add a component",
      text: "Dependencies and shadcn primitives come along automatically.",
      command: installCommand("number-ticker"),
      label: "Copy install command",
    },
    {
      title: "Import and edit",
      text: "The file lives in components/overtrue/. Change the markup, the styles or the behaviour.",
    },
  ];
  return (
    <section className="hx-band" aria-labelledby="install-title">
      <Heading eyebrow="Install" title="One command. The source is yours." id="install-title">
        The shadcn CLI copies editable source into your project and installs what it needs. No
        package to upgrade, nothing to fork.
      </Heading>
      <div className="hx-install">
        <ol className="hx-steps">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span className="hx-step-index" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
                {step.command && (
                  <div className="hx-step-command">
                    <code>{step.command}</code>
                    <CopyButton text={step.command} label={step.label} />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
        <figure className="hx-code dark" style={themeVariables(theme, "dark")}>
          <div className="hx-code-bar">
            <span>components/revenue.tsx</span>
            <span>TSX</span>
          </div>
          <HighlightedCode text={exampleCode} language="tsx" />
          <figcaption className="hx-code-output">
            <span>Rendered</span>
            <NumberTicker value={total} format="currency" highlightChanges className="hx-ticker" />
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

const faqs = [
  {
    q: "What is included?",
    a: () => (
      <>
        {componentCount} components, {blockCount} complete blocks and an optional theme. The
        workspace gallery adds {workspacePages.length} pages to explore; those example pages are
        separate from the installable registry.
      </>
    ),
  },
  {
    q: "Can I use it in a commercial project?",
    a: () => (
      <>
        Yes. The code is available under the <a href="/LICENSE.txt">MIT license</a>. Keep the
        required copyright and license notices when redistributing it.
      </>
    ),
  },
  {
    q: "Does it work with my existing shadcn project?",
    a: () => (
      <>
        The registry targets React, TypeScript and Tailwind CSS v4. Components read your semantic
        tokens, so you can keep your theme and add one component at a time.
      </>
    ),
  },
  {
    q: "Is there a package to keep up to date?",
    a: () => (
      <>
        No. The CLI copies editable source into your project. Your changes stay yours; compare new
        versions before replacing a file you have customised.
      </>
    ),
  },
  {
    q: "Does it include a backend?",
    a: () => (
      <>
        No. Previews use sample data and local interactions. Bring your own API, authentication and
        persistence; the <Link to="/docs/composition">composition guide</Link> shows where to
        connect them.
      </>
    ),
  },
];

export function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="hx-band" aria-labelledby="faq-title">
      <div className="hx-faq">
        <div className="hx-faq-intro">
          <p className="hx-eyebrow">Questions</p>
          <h2 id="faq-title">Good to know.</h2>
          <p>Licensing, compatibility and what is not included.</p>
          <Link to="/docs" className="hx-text-link">
            Read the documentation <IconArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="hx-faq-list">
          {faqs.map((item, index) => {
            const expanded = open === index;
            return (
              <div key={item.q} className="hx-faq-item" data-open={expanded || undefined}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={`faq-${index}`}
                    id={`faq-q-${index}`}
                    onClick={() => setOpen(expanded ? null : index)}
                  >
                    {item.q}
                    <IconChevronDown size={16} aria-hidden="true" />
                  </button>
                </h3>
                <div
                  id={`faq-${index}`}
                  role="region"
                  aria-labelledby={`faq-q-${index}`}
                  className="hx-faq-answer"
                  hidden={!expanded}
                >
                  <p>{item.a()}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: 0.35 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, seen] as const;
}

export function ClosingSection() {
  const { theme } = useStudio();
  const [ledger, seen] = useSeen<HTMLDListElement>();
  const inventory = [
    { label: "Components", value: componentCount, to: "/components" },
    { label: "Blocks", value: blockCount, to: "/blocks" },
    { label: "Card patterns", value: cardCount, to: "/blocks#card-collection-title" },
    { label: "Workspace pages", value: workspacePages.length, to: "/examples" },
  ];
  return (
    <section className="hx-band hx-closing-band" aria-labelledby="closing-title">
      <div className="hx-closing dark" style={themeVariables(theme, "dark")}>
        <div className="hx-closing-grid" aria-hidden="true" />
        <div className="hx-closing-copy">
          <p className="hx-eyebrow">Open source · MIT</p>
          <h2 id="closing-title">Start with one component. Make it yours.</h2>
          <p>
            A better starting point for your next interface. Pick a part, take the source, and
            build something good.
          </p>
          <div className="hx-actions">
            <Link className="hx-button is-primary" to="/components">
              Browse components <IconArrowRight size={16} aria-hidden="true" />
            </Link>
            <a
              className="hx-button"
              href="https://github.com/overtrue/ui"
              target="_blank"
              rel="noreferrer"
            >
              <IconBrandGithub size={16} aria-hidden="true" /> Star on GitHub
              <IconArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
        <dl className="hx-ledger" ref={ledger}>
          {inventory.map((entry) => (
            <div key={entry.label}>
              <dt>
                <Link to={entry.to}>{entry.label}</Link>
              </dt>
              <dd>
                <NumberTicker value={seen ? entry.value : 0} duration={1100} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
