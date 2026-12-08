import type { ReactNode } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import {
  IconArrowRight,
  IconArrowLeft,
  IconClock,
} from "@tabler/icons-react";
import { Command } from "./code";
import { guides } from "./pages";
import workspacePages from "@/data/workspace/pages.json";
import { DocsSidebar, DocsMobileNavigation, DocsToc } from "./docs-navigation";
import { NotFoundView } from "./not-found";

export function GuideLinks() {
  return (
    <nav className="guide-links" aria-label="Guides">
      <NavLink to="/docs" end>
        Getting started
      </NavLink>
      {guides.map((guide) => (
        <NavLink key={guide.slug} to={`/docs/${guide.slug}`}>
          {guide.title}
        </NavLink>
      ))}
    </nav>
  );
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** A section heading with a stable anchor, listed in "On this page". */
function H2({ children }: { children: string }) {
  return <h2 id={slugify(children)}>{children}</h2>;
}

/** Documentation chrome: navigation, a 760px reading column, and the page outline. */
export function DocsShell({ children }: { children: ReactNode }) {
  return (
    <main className="docs-layout dx">
      <DocsSidebar />
      <article className="docs-content dx-article">
        <DocsMobileNavigation />
        {children}
      </article>
      <DocsToc />
    </main>
  );
}

const content = {
  design: (
    <>
      <H2>Quiet surfaces, clear priorities</H2>
      <p>
        Use the page background to separate sections, a card surface to group
        related information, and a border only where it explains a boundary.
        Cards are softly lit: a layered shadow in light mode and a faint top
        highlight in dark mode. Menus, dialogs, and tooltips float on frosted
        glass with a deeper shadow. Reserve the accent color for the current
        selection, a primary action, or one important data series.
      </p>
      <div className="principle-specimen" aria-label="Example metric hierarchy">
        <span>Monthly recurring revenue</span>
        <strong>
          $36,800<span>.00</span>
        </strong>
        <p>
          <span>↑ 12.8%</span> compared with last month
        </p>
        <small>Updated 4 minutes ago</small>
      </div>
      <H2>Data is the light source</H2>
      <p>
        Surfaces stay calm so the data can glow. Lines are 2 px and, in dark
        mode, carry a soft glow in their own color. Areas fade from the line to
        the baseline, bars have rounded ends and dim their neighbors on hover,
        and points sit inside a faint halo. Every chart answers a hover or an
        arrow key with the same readout: a swatch, a label, and a right-aligned
        value.
      </p>
      <H2>Motion that explains change</H2>
      <p>
        Lines draw in, bars and areas rise from the baseline, and numbers roll
        to their new values. Live updates tween over a few hundred milliseconds,
        so a moving window glides instead of jumping. With reduced motion
        turned on, everything appears in its final state.
      </p>
      <H2>One reading order</H2>
      <p>
        A page starts with its title and primary action, followed by the
        summary, the main working area, and supporting context. Keep the most
        important information near the top. Align related labels, values, and
        actions so people can scan without hunting.
      </p>
      <div className="guide-table-wrap">
        <table className="guide-table">
          <caption>A practical type scale</caption>
          <thead>
            <tr>
              <th>Role</th>
              <th>Size</th>
              <th>Use</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Page title</td>
              <td>24–34 px</td>
              <td>One clear subject</td>
            </tr>
            <tr>
              <td>Section title</td>
              <td>14–17 px</td>
              <td>A group of related content</td>
            </tr>
            <tr>
              <td>Body and controls</td>
              <td>14 px · 16 px for mobile inputs</td>
              <td>Reading and everyday actions</td>
            </tr>
            <tr>
              <td>Supporting text</td>
              <td>12–13 px</td>
              <td>Dates, units, and context</td>
            </tr>
          </tbody>
        </table>
      </div>
      <H2>Compact, with room to work</H2>
      <p>
        Start with 24 px between sections and 20–24 px inside a card. Use
        smaller gaps for items that belong together. On narrow screens, reduce
        the number of columns before reducing text size. Let wide tables scroll
        inside their own container.
      </p>
      <H2>Meaning before decoration</H2>
      <p>
        Pair status colors with words. Show a metric’s unit, period, and
        comparison. A lower error rate is good; a lower conversion rate is not.
        Set <code>positiveTrend="down"</code> when a decrease is the desired
        outcome.
      </p>
      <p>
        Use Tabler Icons consistently at 16, 20, or 24 px. Keep decorative icons
        out of the accessibility tree, and give icon-only actions a descriptive
        label.
      </p>
      <H2>Adapt the tokens, keep the relationships</H2>
      <p>
        Components inherit your shadcn semantic colors. Change the primary token
        to match your product, then check its text, hover, focus, and dark-mode
        states together. The <Link to="/docs#theming">optional theme</Link> is a
        starting point, not an installation requirement.
      </p>
    </>
  ),
  composition: (
    <>
      <H2>Choose your starting point</H2>
      <p>
        Use a <Link to="/components">component</Link> for a single pattern, or a{" "}
        <Link to="/blocks">block</Link> for a complete working area. Blocks
        include their local component dependencies. You can open the source
        selector on any block’s detail page to inspect every included file.
      </p>
      <H2>Choose between similar components</H2>
      <div className="guide-table-wrap">
        <table className="guide-table">
          <thead>
            <tr>
              <th>Need</th>
              <th>Start with</th>
              <th>Use when you need more</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>A metric</td>
              <td>
                <Link to="/components/stat-card">Stat card</Link> · formatted
                values and explicit direction
              </td>
              <td>
                <Link to="/components/kpi-card">KPI card</Link> · numeric
                formatting and fractional deltas
              </td>
            </tr>
            <tr>
              <td>Related metrics</td>
              <td>
                <Link to="/components/metric-group">Metric group</Link> · a
                shared surface
              </td>
              <td>
                Separate cards when each metric needs its own context or action
              </td>
            </tr>
            <tr>
              <td>A record list</td>
              <td>
                <Link to="/components/data-table">Data table</Link> · search,
                sort, and pagination
              </td>
              <td>
                <Link to="/components/advanced-data-table">
                  Interactive table
                </Link>{" "}
                · selection, column controls, and bulk actions
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <H2>Build a readable summary</H2>
      <p>
        Give the page a title, group related metrics, and put the main task
        underneath. These components accept your data and ordinary React
        content.
      </p>
      <Command
        text={
          "npx shadcn@latest add @overtrue/page-header @overtrue/metric-group"
        }
      />
      <p className="note">
        This command uses the{" "}
        <Link to="/docs#namespace">@overtrue namespace configuration</Link>.
        Individual component pages also provide direct-URL installation
        commands.
      </p>
      <Command
        label="overview.tsx"
        language="tsx"
        text={
          'import { PageHeader } from "@/components/overtrue/page-header"\nimport { MetricGroup, MetricGroupItem } from "@/components/overtrue/metric-group"\n\nexport function Overview() {\n  return (\n    <section className="space-y-6">\n      <PageHeader title="Overview" description="Your workspace this month." />\n      <MetricGroup>\n        <MetricGroupItem label="Active projects" value="24" context="6 due this month" />\n        <MetricGroupItem label="Team members" value="18" context="Across 4 teams" />\n        <MetricGroupItem label="Open reviews" value="7" context="2 need your input" />\n        <MetricGroupItem label="Completed" value="83" context="This month" />\n      </MetricGroup>\n    </section>\n  )\n}'
        }
      />
      <H2>Connect real behavior</H2>
      <p>
        Keep fetching, authentication, and persistence in your application. Pass
        records to the table, reports to analytics, and a save callback to
        settings. Stable IDs preserve row identity when data is filtered or
        sorted.
      </p>
      <Command
        label="Settings with an API"
        language="tsx"
        text={
          '<SettingsPanel\n  initialName={workspace.name}\n  initialEmail={workspace.email}\n  onSave={async (values) => {\n    const response = await fetch("/api/workspace", {\n      method: "PATCH",\n      headers: { "Content-Type": "application/json" },\n      body: JSON.stringify(values),\n    })\n    if (!response.ok) throw new Error("Save failed")\n  }}\n/>'
        }
      />
      <p className="note">
        SettingsPanel is a workspace settings block with fixed fields. Edit its
        source for other forms. Import it from its installed file. The workspace
        object and authenticated API endpoint belong to your application; they
        are not included in the registry.
      </p>
      <H2>Design the other states</H2>
      <p>
        Try no records, long labels, a failed save, a slow response, and a
        narrow container. Preserve the user’s input when a request fails. Use{" "}
        <Link to="/components/empty-state">Empty state</Link> to explain what
        they can do next.
      </p>
      <H2>Understand the two collections</H2>
      <p>
        The registry contains portable components and blocks. The{" "}
        {workspacePages.length}-page workspace is a separate example application with shared styles and demo
        data. Its pages are references for composition; they are not all
        separately installable registry items.
      </p>
    </>
  ),
  extending: (
    <>
      <H2>Four layers of control</H2>
      <p>
        Every component is installed as source, so you can always edit the
        file. Before you do, reach for the layer that changes the least: tokens
        for the whole product, data-slot hooks for one part, props and render
        props for content, and composition for new screens.
      </p>
      <H2>Theme with tokens</H2>
      <p>
        Components only use shadcn’s semantic variables, never fixed colors.
        Change <code>--primary</code>, <code>--radius</code>, or{" "}
        <code>--chart-1</code> through <code>--chart-5</code> and every chart,
        badge, and focus ring follows, in light and dark. The{" "}
        <Link to="/docs#theming">theme studio</Link> derives a full set from one
        accent and exports it for your <code>globals.css</code>.
      </p>
      <Command
        label="globals.css"
        language="css"
        text={
          ":root {\n  --primary: oklch(0.550 0.248 265.4);\n  --chart-2: oklch(0.600 0.130 161.4);\n  --radius: 0.75rem;\n}\n\n.dark {\n  --primary: oklch(0.720 0.203 265.4);\n}"
        }
      />
      <H2>Restyle a part with data-slot</H2>
      <p>
        Each component marks its root and its important parts with a{" "}
        <code>data-slot</code> attribute, and states with data attributes such
        as <code>data-status</code> or <code>data-direction</code>. Target them
        from your stylesheet without touching the component.
      </p>
      <Command
        label="overrides.css"
        language="css"
        text={
          '/* Square host cells and a louder critical state */\n[data-slot="host-map-cell"] {\n  border-radius: 2px;\n}\n[data-slot="host-map-cell"][data-status="critical"] {\n  outline: 2px solid var(--destructive);\n}\n\n/* Tabular numbers in every ticker */\n[data-slot="number-ticker"] {\n  font-variant-numeric: tabular-nums slashed-zero;\n}'
        }
      />
      <p className="note">
        The root of every component also accepts <code>className</code> and
        forwards ordinary HTML attributes, so Tailwind classes work too.
      </p>
      <H2>Replace content with render props</H2>
      <p>
        Formatters change how values read; render props replace a piece of
        markup entirely. Charts accept <code>valueFormatter</code>, and most
        data components offer slots such as <code>renderLabel</code>,{" "}
        <code>renderTooltip</code>, or <code>renderDetail</code>.
      </p>
      <Command
        label="spend.tsx"
        language="tsx"
        text={
          '<Treemap\n  data={spend}\n  valueFormatter={(value) => `$${(value / 1000).toFixed(1)}k`}\n  renderLabel={(node, { share }) => (\n    <span className="font-medium">\n      {node.label} <small>{Math.round(share * 100)}%</small>\n    </span>\n  )}\n/>'
        }
      />
      <H2>Control state from outside</H2>
      <p>
        Interactive components work on their own, and also accept a controlled
        value with a change callback. Use the controlled form to sync a
        selection with the URL, another panel, or your store.
      </p>
      <Command
        label="fleet.tsx"
        language="tsx"
        text={
          'const [selected, setSelected] = useState<string | null>(null)\n\n<HostMap\n  hosts={hosts}\n  selectedId={selected}\n  onSelect={(host) => setSelected(host.id)}\n/>\n<LogStream entries={logs.filter((entry) => !selected || entry.source === selected)} />'
        }
      />
      <H2>Feed live data into a block</H2>
      <p>
        Blocks are compositions you own. The realtime monitor reads one{" "}
        <code>Telemetry</code> object; its simulator is only a stand-in. Keep
        the same shape and connect your stream.
      </p>
      <Command
        label="use-telemetry.ts"
        language="tsx"
        text={
          'export function useTelemetry(): Telemetry {\n  const [data, setData] = useState<Telemetry>(initialTelemetry)\n  useEffect(() => {\n    const source = new EventSource("/api/telemetry")\n    source.onmessage = (event) => {\n      const sample = JSON.parse(event.data)\n      setData((current) => ({\n        ...sample,\n        // Keep the window length constant so the chart glides.\n        requests: [...current.requests.slice(1), sample.requestsPerSecond],\n        latency: [...current.latency.slice(1), sample.p95],\n      }))\n    }\n    return () => source.close()\n  }, [])\n  return data\n}'
        }
      />
    </>
  ),
  accessibility: (
    <>
      <H2>Start with the keyboard</H2>
      <p>
        Move through the page with Tab and Shift+Tab. Every action needs a
        visible focus indicator, a meaningful name, and a sensible position in
        the reading order. Use native buttons for actions and links for
        navigation.
      </p>
      <ul className="guide-list">
        <li>
          Menus and dialogs should close with Escape and return focus to the
          trigger.
        </li>
        <li>A modal should keep keyboard focus inside while it is open.</li>
        <li>Give icon-only buttons an aria-label that describes the action.</li>
        <li>Keep focus visible when controls sit inside scrolling areas.</li>
      </ul>
      <H2>Make data understandable without color</H2>
      <p>
        Use a status label alongside its color. Add units and comparison periods
        to metrics. A sparkline needs a meaningful text alternative; a detailed
        chart also needs values people can inspect.
      </p>
      <Command
        label="A meaningful trend label"
        language="tsx"
        text={
          '<Sparkline\n  data={[164, 152, 148, 136, 124]}\n  label="Response time fell from 164 ms to 124 ms over five days"\n/>'
        }
      />
      <p className="note">
        Import Sparkline from <code>@/components/overtrue/sparkline</code>. The
        text alternative should describe your actual data.
      </p>
      <H2>Forms should explain themselves</H2>
      <p>
        Keep labels visible instead of using a placeholder as the only label.
        Associate each label with its input. Explain a failed submission beside
        the form, preserve its values, and announce save results with a status
        region.
      </p>
      <H2>Respect the viewport and motion preference</H2>
      <p>
        Check keyboard access, 200% zoom, and a narrow screen. Let text wrap,
        keep touch targets comfortable, and contain wide tables. Honor
        reduced-motion preferences; animation should never be required to
        understand a result.
      </p>
      <H2>Offer more contrast</H2>
      <p>
        Open Customize theme to choose Standard, High, or System contrast. High
        strengthens text, input boundaries, and chart colors in both light and
        dark modes. System follows <code>prefers-contrast: more</code>. Your
        choice carries between the gallery and workspace, and the theme export
        includes the system media query when selected.
      </p>
      <H2>Verify the finished application</H2>
      <p>
        The components provide useful foundations, but your data, custom styles,
        and composition affect accessibility. Check contrast in both themes,
        test a screen reader, and review the complete task flow. This guide is
        not a claim of accessibility certification.
      </p>
    </>
  ),
  troubleshooting: (
    <>
      <H2>The CLI cannot find @overtrue</H2>
      <p>
        The namespace is configured in your project’s components.json; it is not
        a built-in public registry name. Follow the{" "}
        <Link to="/docs#namespace">namespace setup</Link>, or use the full JSON
        URL from a component’s installation section.
      </p>
      <H2>The component has no styles</H2>
      <p>
        Confirm your global Tailwind CSS v4 stylesheet is loaded and that the
        installed component directory is included in source detection. Check
        that shadcn semantic tokens such as <code>--card</code>,{" "}
        <code>--foreground</code>, and <code>--border</code> are defined. You do
        not need to copy the workspace stylesheet.
      </p>
      <H2>An import cannot be resolved</H2>
      <p>
        Check your components.json aliases against your TypeScript and bundler
        aliases. Keep the files added by the registry together: blocks import
        their included local components. Reinstall from the registry if only the
        main block file was copied manually.
      </p>
      <H2>A chart is blank or clipped</H2>
      <p>
        Make sure the parent has a usable width and height. In a flex or grid
        layout, add <code>min-w-0</code> to the chart’s containing column. Use
        the registry’s declared Recharts 2.x dependency, and pass numeric values
        rather than formatted strings such as “1,200”.
      </p>
      <H2>Dark mode does not follow the application</H2>
      <p>
        The components use the <code>.dark</code> convention and semantic
        tokens. Check that the class is on an ancestor and that your theme
        defines the dark variables. The website and the workspace demo keep
        separate theme preferences.
      </p>
      <H2>A save disappears after refresh</H2>
      <p>
        Previews use local demo state. Connect SettingsPanel’s onSave callback
        to your application and reload saved values through your data layer.
        Authentication, mail delivery, billing, and persistence are not included
        services.
      </p>
      <H2>Updating would replace local changes</H2>
      <p>
        Installed files belong to your project. Commit or back up your edits,
        inspect the latest source on the component page, and compare before
        accepting an overwrite. You can adopt an individual fix without
        replacing an entire block.
      </p>
    </>
  ),
};

export function GuidePage() {
  const { slug } = useParams();
  const index = guides.findIndex((guide) => guide.slug === slug);
  const guide = guides[index];
  if (!guide)
    return (
      <NotFoundView
        title="Guide not found"
        text="This guide may have been renamed. The handbook lists every guide we publish."
        action={{ to: "/docs", label: "Back to documentation" }}
      />
    );
  const previous = guides[index - 1];
  const next = guides[index + 1];
  const minutes = guideMinutes[guide.slug];
  return (
    <DocsShell>
      <header className="dx-head">
        <nav className="dx-crumbs" aria-label="Breadcrumb">
          <Link to="/docs">Documentation</Link>
          <span aria-hidden="true">/</span>
          <span>Handbook</span>
        </nav>
        <h1>{guide.title}</h1>
        <p className="dx-lead">{guide.description}</p>
        <p className="dx-meta">
          <span>
            Guide {index + 1} of {guides.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <IconClock size={14} aria-hidden="true" />
            {minutes} min read
          </span>
        </p>
      </header>
      {content[guide.slug]}
      <nav className="dx-pager" aria-label="Guide pagination">
        <Link to={previous ? `/docs/${previous.slug}` : "/docs"}>
          <small>
            <IconArrowLeft size={14} aria-hidden="true" />
            Previous
          </small>
          <span>{previous?.title ?? "Getting started"}</span>
        </Link>
        <Link to={next ? `/docs/${next.slug}` : "/components"} data-next>
          <small>
            Next
            <IconArrowRight size={14} aria-hidden="true" />
          </small>
          <span>{next?.title ?? "Explore components"}</span>
        </Link>
      </nav>
    </DocsShell>
  );
}

/** Rough reading time, from the guide's prose at ~220 words a minute. */
const guideMinutes: Record<(typeof guides)[number]["slug"], number> = {
  design: 3,
  composition: 3,
  extending: 4,
  accessibility: 3,
  troubleshooting: 3,
};
