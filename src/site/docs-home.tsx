import { Link } from "react-router-dom";
import {
  IconAccessible,
  IconArrowRight,
  IconArrowUpRight,
  IconBox,
  IconInfoCircle,
  IconLayoutDashboard,
  IconPalette,
  IconPuzzle,
  IconStack2,
  IconTool,
} from "@tabler/icons-react";
import workspacePages from "@/data/workspace/pages.json";
import { Command } from "./code";
import { DocsShell } from "./guides";
import { guides } from "./pages";
import { componentCount, blockCount } from "./catalog";
import { ThemeStudioPanel } from "./theme-studio";

const origin = window.location.origin;
const command = (name: string) =>
  `npx shadcn@latest add ${origin}/r/${name}.json`;

const path = [
  {
    href: "#installation",
    title: "Install a component",
    text: "Initialize shadcn/ui and add your first editable component.",
  },
  {
    href: "#namespace",
    title: "Name the registry",
    text: "Install anything with a short @overtrue/ command.",
  },
  {
    href: "#theming",
    title: "Make it yours",
    text: "Keep your tokens, or build a theme in the studio.",
  },
  {
    href: "#workspace",
    title: "Explore the workspace",
    text: `${workspacePages.length} complete pages to learn composition from.`,
  },
];

const guideIcons = {
  design: IconPalette,
  composition: IconLayoutDashboard,
  extending: IconPuzzle,
  accessibility: IconAccessible,
  troubleshooting: IconTool,
} as const;

export function DocsHome() {
  const namespace = JSON.stringify(
    { registries: { "@overtrue": `${origin}/r/{name}.json` } },
    null,
    2,
  );
  return (
    <DocsShell>
      <header className="dx-head">
        <p className="dx-eyebrow">Documentation</p>
        <h1 id="introduction">Introduction</h1>
        <p className="dx-lead">
          overtrue/ui is a collection of editable components for admin panels,
          dashboards, and consoles. Familiar shadcn/ui foundations, with
          compact layouts and considered details.
        </p>
      </header>
      <ol className="dx-path" aria-label="Getting started path">
        {path.map((step, index) => (
          <li key={step.href}>
            <Link to={`/docs${step.href}`}>
              <span className="dx-path-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <strong>{step.title}</strong>
              <span>{step.text}</span>
              <IconArrowRight size={15} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ol>
      <div className="dx-callout">
        <IconInfoCircle size={18} aria-hidden="true" />
        <p>
          Install just what you need. The source lives in your project, so you
          can change every detail without waiting on a library release.
        </p>
      </div>
      <h2 id="components-and-blocks">Components and blocks</h2>
      <p>
        Components provide a focused UI behavior or presentation through data,
        children, and callbacks: inputs, tables, charts, and layout primitives.
        Blocks assemble these pieces into a specific interface, such as
        workspace settings, a pricing card, or a dashboard. A block can accept
        props and still be a block; the boundary is its purpose, not its size or
        whether it uses other components.
      </p>
      <div className="dx-compare">
        <Link to="/components">
          <span className="dx-tile" aria-hidden="true">
            <IconBox size={18} stroke={1.75} />
          </span>
          <strong>
            {componentCount} components
            <IconArrowUpRight size={14} aria-hidden="true" />
          </strong>
          <span>One behavior or presentation, driven by props.</span>
        </Link>
        <Link to="/blocks">
          <span className="dx-tile" aria-hidden="true">
            <IconStack2 size={18} stroke={1.75} />
          </span>
          <strong>
            {blockCount} blocks
            <IconArrowUpRight size={14} aria-hidden="true" />
          </strong>
          <span>A complete working area, composed from components.</span>
        </Link>
      </div>
      <h2 id="installation">Start with one component</h2>
      <ol className="dx-steps">
        <li>
          <h3>Initialize shadcn/ui</h3>
          <p>
            Use a React project with TypeScript, Tailwind CSS v4, and an{" "}
            <code>@/</code> import alias. Initialize shadcn/ui if you haven’t
            already:
          </p>
          <Command text="npx shadcn@latest init" />
        </li>
        <li>
          <h3>Add a component</h3>
          <p>
            Then add your first overtrue/ui component. The CLI resolves the
            required shadcn/ui primitives and npm dependencies.
          </p>
          <Command text={command("stat-card")} />
        </li>
        <li>
          <h3>Import it</h3>
          <p>The file lives in your project. Import it like any other component.</p>
          <Command
            label="React"
            language="tsx"
            text={
              'import { StatCard } from "@/components/overtrue/stat-card"\n\nexport default function Overview() {\n  return <StatCard title="Total revenue" value="$36,800" change="12.8%" trend="up" />\n}'
            }
          />
        </li>
      </ol>
      <h2 id="namespace">Give the registry a name</h2>
      <p>
        Merge this entry into your project’s <code>components.json</code>. Keep
        your existing configuration and other registries.
      </p>
      <Command
        label="components.json · merge this entry"
        text={namespace}
        language="json"
      />
      <p>Now you can install components with a short command:</p>
      <Command text="npx shadcn@latest add @overtrue/dashboard" />
      <p className="note">
        The namespace is configured in your own project. overtrue/ui has not
        been submitted to the official shadcn Directory.
      </p>
      <h2 id="theming">A familiar theme system</h2>
      <p>
        Components inherit your shadcn semantic tokens: background, foreground,
        card, primary, border, and muted. Keep your existing theme, or install
        the optional overtrue/ui theme for the Ultramarine accent, Ink neutrals,
        and a matched chart palette.
      </p>
      <Command text={command("overtrue-theme")} />
      <p className="note">
        The theme updates CSS variables in your global stylesheet. Review the
        changes if you already have a custom theme. Dark mode uses the{" "}
        <code>.dark</code> class.
      </p>
      <p>
        Or build a theme here. The studio recolors this site and every preview
        as you go, derives a chart palette and dark variants from your accent,
        and exports the variables in the oklch() notation shadcn/ui uses. Color
        scheme, accent, neutrals, radius, and contrast carry into the workspace.
        Choose Standard, High, or System contrast; System follows your device
        and the exported CSS includes that preference.
      </p>
      <div className="docs-studio">
        <ThemeStudioPanel />
      </div>
      <h2 id="workspace">{workspacePages.length} pages to explore</h2>
      <p>
        The <Link to="/examples">workspace gallery</Link> brings together studio
        operations, project delivery, client relationships, and the interface
        patterns behind them. These pages are complete examples. The registry
        currently distributes {componentCount} standalone components,{" "}
        {blockCount} blocks, and one optional theme.
      </p>
      <p>
        Registry components use ordinary Tailwind classes and shadcn/ui
        primitives. They do not require the workspace gallery’s stylesheet or
        static assets.
      </p>
      <h2 id="keep-building">Keep building</h2>
      <nav className="dx-guides" aria-label="Guides">
        {guides.map((guide) => {
          const Icon = guideIcons[guide.slug];
          return (
            <Link key={guide.slug} to={`/docs/${guide.slug}`}>
              <span className="dx-tile" aria-hidden="true">
                <Icon size={18} stroke={1.75} />
              </span>
              <strong>{guide.title}</strong>
              <span>{guide.description}</span>
            </Link>
          );
        })}
      </nav>
      <h2 id="credits">Built on good foundations</h2>
      <p>
        overtrue/ui’s source is available under the{" "}
        <a href="/LICENSE.txt">MIT license</a>. Components are built on{" "}
        <a href="https://ui.shadcn.com/">shadcn/ui</a>, React, Tailwind CSS, and
        Tabler Icons. Required third-party attribution is preserved in the{" "}
        <a href="/THIRD_PARTY_NOTICES.txt">license notices</a>.
      </p>
      <p>
        Our registry follows the{" "}
        <a href="https://ui.shadcn.com/docs/registry">
          shadcn Registry specification
        </a>
        . The component browsing and installation experience takes cues from{" "}
        <a href="https://www.kibo-ui.com/">Kibo UI</a> and{" "}
        <a href="https://basecn.dev/">Basecn</a>.
      </p>
      <nav className="dx-pager is-single" aria-label="Next step">
        <Link to="/components" data-next>
          <small>
            Next
            <IconArrowRight size={14} aria-hidden="true" />
          </small>
          <span>Find your first component</span>
        </Link>
      </nav>
    </DocsShell>
  );
}
