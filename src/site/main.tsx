import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  IconArrowUpRight as ArrowUpRight,
  IconArrowRight as ArrowRight,
  IconArrowDown as ArrowDown,
  IconMenu2 as Menu,
  IconX as X,
  IconMoon as Moon,
  IconSun as Sun,
  IconSearch as Search,
  IconCode as Code2,
  IconChevronRight as ChevronRight,
  IconBrandGithub as Github,
  IconArrowLeft as ArrowLeft,
  IconEye as Eye,
} from "@tabler/icons-react";
import {
  catalog,
  catalogPath,
  componentCount,
  blockCount,
  blockCollections,
  cardCount,
  componentCategories,
  type ItemName,
} from "./catalog";
import { usageSource } from "./usage";
import { Example } from "./examples";
import { dashboardCatalog } from "./dashboard-catalog";
import { FitPreview } from "./fit-preview";
import workspacePages from "@/data/workspace/pages.json";
import { Command, CopyAction, CopyButton, HighlightedCode } from "./code";
import { GuidePage } from "./guides";
import {
  ComponentSidebar,
} from "./docs-navigation";
import { SiteSearch } from "./search";
import { DocsHome } from "./docs-home";
import { ExamplesGallery } from "./examples-gallery";
import { NotFoundView } from "./not-found";
import { BrandMark } from "@/components/brand-mark";
import { sitePages } from "./pages";
import { Home } from "./home";
import { CardCollection, CardBlockPage } from "./blocks";
import { CollectionIntro } from "./collection-intro";
import { SearchField } from "@/registry/overtrue/search-field";
import { PreviewStage, StageFrame, STAGE_PARAM } from "./preview-stage";
import {
  ThemeStudioButton,
  ThemeStudioProvider,
} from "./theme-studio";
import "@fontsource-variable/mona-sans/wdth.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./site.css";
import "./navigation-polish.css";
import "./inner-pages.css";
import "@/styles/native-select.css";
import "./system.css";
import "./home.css";
import "./home-refined.css";
import "./site-refined.css";
import "./refined-catalog.css";
import "./refined-docs.css";

const sources = import.meta.glob("../registry/overtrue/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
const origin = window.location.origin;
const command = (name: string) =>
  `npx shadcn@latest add ${origin}/r/${name}.json`;

function Logo() {
  return (
    <span className="wordmark">
      <BrandMark />
      <span>
        overtrue<span className="wordmark-slash">/</span>ui
      </span>
    </span>
  );
}
function ThemeToggle() {
  const readPreference = () => {
    try {
      const stored = localStorage.getItem("overtrue-site-theme");
      return stored === "light" || stored === "dark" ? stored : "system";
    } catch {
      return "system";
    }
  };
  const [preference, setPreference] = useState(readPreference);
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const dark = preference === "dark" || (preference === "system" && systemDark);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const refresh = () => setSystemDark(media.matches);
    const storage = (event: StorageEvent) => {
      if (event.key === "overtrue-site-theme" || event.key === null)
        setPreference(readPreference());
    };
    media.addEventListener("change", refresh);
    window.addEventListener("storage", storage);
    return () => {
      media.removeEventListener("change", refresh);
      window.removeEventListener("storage", storage);
    };
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  const toggle = () => {
    const next = dark ? "light" : "dark";
    setPreference(next);
    try {
      localStorage.setItem("overtrue-site-theme", next);
    } catch {
      /* Storage is optional. */
    }
  };
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={toggle}
    >
      {dark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}
function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const dismissOutside = (event: Event) => {
      if (
        event.target instanceof Node &&
        !navigationRef.current?.contains(event.target) &&
        !toggleRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const desktop = window.matchMedia("(min-width: 900px)");
    const dismissDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    window.addEventListener("keydown", close);
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);
    desktop.addEventListener("change", dismissDesktop);
    navigationRef.current
      ?.querySelector<HTMLAnchorElement>("a")
      ?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
      desktop.removeEventListener("change", dismissDesktop);
    };
  }, [open]);
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
    const pathname = location.pathname.replace(/\/+$/, "") || "/";
    const page = sitePages.find((page) => page.path === pathname);
    const title = page
      ? `${page.title} — overtrue/ui`
      : "Page not found — overtrue/ui";
    const description =
      page?.description ??
      "This page could not be found. Explore overtrue/ui components and documentation.";
    document.title = title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description);
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute("content", title);
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute("content", description);
    document
      .querySelector('meta[property="og:url"]')
      ?.setAttribute("content", `https://ui.overtrue.xyz${pathname}`);
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", `https://ui.overtrue.xyz${pathname}`);
    document
      .querySelector('meta[name="robots"]')
      ?.setAttribute("content", page ? "index,follow" : "noindex,follow");
  }, [location.pathname]);
  useEffect(() => {
    if (!location.hash) return;
    let id: string;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const frame = requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);
  return (
    <header
      className={`site-header${location.pathname === "/" ? " site-header-home is-home" : ""}`}
    >
      <div className="site-header-inner">
        <Link to="/" aria-label="overtrue/ui home">
          <Logo />
        </Link>
        <nav
          ref={navigationRef}
          className={open ? "main-nav open" : "main-nav"}
          id="site-navigation"
          aria-label="Main navigation"
        >
          <NavLink to="/components">Components</NavLink>
          <NavLink to="/blocks">Blocks</NavLink>
          <NavLink to="/docs">Documentation</NavLink>
          <NavLink to="/examples">
            Examples <span className="nav-count">{workspacePages.length}</span>
          </NavLink>
        </nav>
        <div className="header-actions">
          <SiteSearch />
          <ThemeStudioButton />
          <a
            className="icon-button"
            href="https://github.com/overtrue/ui"
            target="_blank"
            rel="noreferrer"
            aria-label="overtrue/ui on GitHub"
            title="View on GitHub"
          >
            <Github size={18} aria-hidden="true" />
          </a>
          <ThemeToggle />
          <a className="header-preview" href="/workspace/">
            Open workspace
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="icon-button mobile-toggle"
            aria-controls="site-navigation"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
function Footer() {
  const isHome = useLocation().pathname === "/";
  return (
    <footer className={`site-footer${isHome ? " home-footer is-home" : ""}`}>
      <div>
        <Link to="/">
          <Logo />
        </Link>
        <p>Dashboard and console components for shadcn/ui. Open source under the MIT license.</p>
      </div>
      <nav className="footer-links" aria-label="Footer navigation">
        <div>
          <span>Explore</span>
          <Link to="/components">Components</Link>
          <Link to="/blocks">Blocks</Link>
          <Link to="/examples">Workspace examples</Link>
        </div>
        <div>
          <span>Build</span>
          <Link to="/docs">Getting started</Link>
          <Link to="/docs/design">Design principles</Link>
          <Link to="/docs/troubleshooting">Troubleshooting</Link>
        </div>
        <div>
          <span>Resources</span>
          <a
            href="https://github.com/overtrue/ui"
            target="_blank"
            rel="noreferrer"
          >
            GitHub repository
          </a>
          <a
            href="https://github.com/overtrue/ui/issues"
            target="_blank"
            rel="noreferrer"
          >
            Report an issue
          </a>
          <a href="/r/registry.json">Registry JSON</a>
          <a href="/llms.txt">For agents</a>
          <a href="/LICENSE.txt">MIT license</a>
        </div>
      </nav>
      {isHome && (
        <div className="footer-signature" aria-hidden="true">
          overtrue<span>/</span>ui
        </div>
      )}
      <div className="footer-note">
        <span>
          An independent project by{" "}
          <a
            href="https://github.com/overtrue"
            target="_blank"
            rel="noreferrer"
          >
            overtrue <ArrowUpRight size={11} />
          </a>
          .
        </span>
        <span>Built with React, Tailwind CSS, shadcn/ui, and Tabler Icons.</span>
      </div>
    </footer>
  );
}
/** Catalog copy marks identifiers with backticks; show them as code. */
function inlineCode(text: string) {
  return text
    .split(/(`[^`]+`)/g)
    .map((part, index) =>
      part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
        <code key={index}>{part.slice(1, -1)}</code>
      ) : (
        part
      ),
    );
}
function ComponentTile({ name }: { name: ItemName }) {
  const item = catalog.find((item) => item.name === name)!;
  const isBlock = item.category === "Blocks";
  return (
    <article
      className={`cx-tile component-tile tile-${name}`}
      data-category={item.category}
    >
      <div className="cx-tile-well tile-preview" inert aria-hidden="true">
        <FitPreview fit="width" height={isBlock ? 340 : 248}>
          <Example name={name} />
        </FitPreview>
      </div>
      <Link
        className="cx-tile-caption tile-caption"
        to={catalogPath(item)}
        aria-label={`${item.title}, open full preview`}
      >
        <span>
          <strong>{item.title}</strong>
          <small>{item.description.replaceAll("`", "")}</small>
        </span>
        <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
    </article>
  );
}
/**
 * A search box backed by the URL. The box keeps its own draft so typing stays
 * instant even when the results take a moment to re-render, and it follows the
 * URL whenever something else changes it (Clear filters, Back, a shared link).
 */
function useUrlDraft(value: string, commit: (value: string) => void) {
  const [draft, setDraft] = useState(value);
  const committed = useRef(value);
  useEffect(() => {
    if (value === committed.current) return;
    committed.current = value;
    setDraft(value);
  }, [value]);
  const change = (next: string) => {
    committed.current = next;
    setDraft(next);
    commit(next);
  };
  return [draft, change] as const;
}
function Catalog({ blocks = false }: { blocks?: boolean }) {
  const [params, setParams] = useSearchParams();
  const search = useRef<HTMLInputElement>(null);
  const collection = blockCollections.find(
    (group) => group.label === params.get("blockCategory"),
  );
  const categories = blocks
    ? ["All", ...blockCollections.map((group) => group.label)]
    : ["All", ...componentCategories];
  const queryKey = blocks ? "blockQuery" : "q";
  const categoryKey = blocks ? "blockCategory" : "category";
  const query = params.get(queryKey) ?? "";
  const category = blocks
    ? (collection?.label ?? "All")
    : (categories.find((value) => value === params.get(categoryKey)) ?? "All");
  const updateFilter = (key: string, value: string) => {
    // History updates before React renders; preserve changes from the other collection.
    const next = new URLSearchParams(window.location.search);
    if (value && !(key === categoryKey && value === "All"))
      next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const setQuery = (value: string) => updateFilter(queryKey, value);
  const [queryDraft, setQueryDraft] = useUrlDraft(query, setQuery);
  const setCategory = (value: string) => updateFilter(categoryKey, value);
  const matchingQuery = catalog.filter(
    (item) =>
      (blocks ? item.category === "Blocks" : item.category !== "Blocks") &&
      `${item.title} ${item.name} ${item.description}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const categoryItems = (value: string) =>
    matchingQuery.filter(
      (item) =>
        value === "All" ||
        (blocks
          ? blockCollections
              .find((group) => group.label === value)
              ?.names.includes(item.name)
          : item.category === value),
    );
  const items = categoryItems(category);
  const tabs = useRef<HTMLDivElement>(null);
  // On narrow screens the tab row scrolls; keep the selected tab in view.
  useEffect(() => {
    const row = tabs.current;
    const pressed = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!row || !pressed || row.scrollWidth <= row.clientWidth) return;
    const left = pressed.offsetLeft - row.offsetLeft;
    if (left < row.scrollLeft || left + pressed.offsetWidth > row.scrollLeft + row.clientWidth)
      row.scrollTo({ left: Math.max(0, left - 16) });
  }, [category]);
  const clearFilters = () => {
    const next = new URLSearchParams(window.location.search);
    next.delete(queryKey);
    next.delete(categoryKey);
    setParams(next, { replace: true });
    search.current?.focus();
  };
  return (
    <main className="cx cx-catalog catalog-page">
      <CollectionIntro blocks={blocks}>
        {blocks ? (
          <nav className="cx-shortcuts" aria-label="Block collections">
            <a href="#composed-blocks">
              <strong>{blockCount}</strong>
              <span>
                Composed blocks
                <ArrowDown size={14} aria-hidden="true" />
              </span>
            </a>
            <a href="#card-collection-title">
              <strong>{cardCount}</strong>
              <span>
                Card patterns
                <ArrowDown size={14} aria-hidden="true" />
              </span>
            </a>
          </nav>
        ) : undefined}
      </CollectionIntro>
      <section
        className="cx-collection"
        aria-labelledby={blocks ? "composed-blocks" : undefined}
        aria-label={blocks ? undefined : "All components"}
      >
        {blocks && (
          <div className="cx-section-head">
            <p className="cx-eyebrow">Composed blocks</p>
            <h2 id="composed-blocks">Complete interfaces to start from</h2>
            <p>
              Dashboards, settings, and everyday workflows, wired with sample
              data and working interactions.
            </p>
          </div>
        )}
        <div className="cx-toolbar">
          <div
            ref={tabs}
            className="cx-segmented cx-filter"
            role="group"
            aria-label={blocks ? "Filter composed blocks" : "Filter components"}
          >
            {categories.map((value) => (
              <button
                type="button"
                key={value}
                aria-pressed={value === category}
                onClick={() => setCategory(value)}
              >
                {value === "All" && blocks ? "All blocks" : value}
                <span className="filter-count" aria-hidden="true">
                  {categoryItems(value).length}
                </span>
              </button>
            ))}
          </div>
          <SearchField
            ref={search}
            containerClassName="cx-search"
            label={blocks ? "Search composed blocks" : "Search components"}
            placeholder={blocks ? "Find a block…" : "Search components…"}
            value={queryDraft}
            onValueChange={setQueryDraft}
            autoComplete="off"
            spellCheck={false}
            name={queryKey}
          />
        </div>
        <div className="cx-results">
          <p role="status">
            <strong>{items.length}</strong> of{" "}
            {blocks ? blockCount : componentCount}{" "}
            {blocks ? "blocks" : "components"}
            {category !== "All" ? ` in ${category}` : ""}
          </p>
          {(query || category !== "All") && (
            <button
              type="button"
              className="cx-reset"
              onClick={clearFilters}
            >
              <X size={13} aria-hidden="true" /> Reset filters
            </button>
          )}
        </div>
        <div
          className={
            blocks ? "cx-grid is-blocks block-grid" : "cx-grid component-grid"
          }
        >
          {items.map((item) => (
            <ComponentTile key={item.name} name={item.name} />
          ))}
        </div>
      </section>
      {!items.length && (
        <div className="cx-empty search-empty">
          <span className="cx-empty-icon">
            <Search size={18} aria-hidden="true" />
          </span>
          <h2>{blocks ? "No matching blocks." : "No components found."}</h2>
          <p>Try a different term or category.</p>
          <button className="cx-button" type="button" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      )}
      {blocks && <CardCollection />}
    </main>
  );
}
function BlockPage() {
  const { id } = useParams();
  return catalog.some(
    (item) => item.name === id && item.category === "Blocks",
  ) ? (
    <ComponentPage />
  ) : (
    <CardBlockPage />
  );
}
function ComponentPage() {
  const { name: componentName, id } = useParams();
  const name = componentName ?? id;
  const navigate = useNavigate();
  const item = catalog.find((item) => item.name === name);
  const [tab, setTab] = useState("Preview");
  const [sourceFile, setSourceFile] = useState(name);
  const preview = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setTab("Preview");
    setSourceFile(name);
  }, [name]);
  if (!item) return <NotFound />;
  if (componentName && item.category === "Blocks")
    return <Navigate to={catalogPath(item)} replace />;
  const isBlock = item.category === "Blocks";
  const collection = isBlock ? "Blocks" : "Components";
  const collectionPath = isBlock ? "/blocks" : "/components";
  const siblings = catalog.filter(
    (entry) => (entry.category === "Blocks") === isBlock,
  );
  const position = siblings.findIndex((entry) => entry.name === item.name);
  const previous = siblings[position - 1];
  const next = siblings[position + 1];
  const group = isBlock
    ? (blockCollections.find((group) => group.names.includes(item.name))
        ?.label ?? "Block")
    : item.category;
  const files: string[] = [];
  function addSource(name: string) {
    if (files.includes(name)) return;
    files.push(name);
    const content = sources[`../registry/overtrue/${name}.tsx`] ?? "";
    for (const match of content.matchAll(/from\s+["']\.\/([^"']+)["']/g))
      addSource(match[1]);
  }
  addSource(item.name);
  const source = sources[`../registry/overtrue/${sourceFile}.tsx`] ?? "";
  const usage = usageSource(item);
  const showSource = () => {
    setTab("Source");
    preview.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  return (
    <main className="cx cx-detail component-docs">
      <ComponentSidebar
        items={siblings}
        collection={collection}
        collectionPath={collectionPath}
      />
      <article className="cx-article">
        <label className="component-picker cx-picker">
          Browse {collection.toLowerCase()}
          <select
            className="native-select"
            aria-label={`Browse ${collection.toLowerCase()}`}
            value={item.name}
            onChange={(event) => {
              const entry = siblings.find(
                (entry) => entry.name === event.target.value,
              );
              if (entry) navigate(catalogPath(entry));
            }}
          >
            {siblings.map((entry) => (
              <option key={entry.name} value={entry.name}>
                {entry.title}
              </option>
            ))}
          </select>
        </label>
        <header className="cx-head">
          <nav className="cx-crumbs" aria-label="Breadcrumb">
            <Link to={collectionPath}>{collection}</Link>
            <ChevronRight size={12} aria-hidden="true" />
            <span aria-current="page">{item.title}</span>
          </nav>
          <p className="cx-eyebrow">{group}</p>
          <h1>{item.title}</h1>
          <p className="cx-lede">{inlineCode(item.description)}</p>
          {dashboardCatalog.some((entry) => entry.name === item.name) && (
            <p className="cx-credit" data-component-credit>
              This component is adapted from{" "}
              <a
                href="https://dashboardcn.com/docs"
                target="_blank"
                rel="noreferrer"
              >
                dashboardcn
              </a>
              , with styling and examples tailored for overtrue/ui.
            </p>
          )}
          <div className="cx-actions">
            <CopyAction
              text={command(item.name)}
              label="Copy install command"
              className="is-primary"
            />
            <button type="button" className="cx-button" onClick={showSource}>
              <Code2 size={15} aria-hidden="true" />
              View source
            </button>
            <span className="cx-meta">
              {item.dependencies.length
                ? `Uses ${item.dependencies.join(", ")}`
                : "No extra shadcn/ui primitives"}
            </span>
          </div>
        </header>
        <nav className="cx-jump" aria-label="On this page">
          <span aria-hidden="true">On this page</span>
          <a href="#installation">Installation</a>
          <a href="#usage">Usage</a>
          {"api" in item && <a href="#props">API reference</a>}
          <a href="#customize">Make it yours</a>
        </nav>
        <section
          ref={preview}
          className="cx-window"
          id="component-preview"
          aria-label={`${item.title} ${tab === "Preview" ? "preview" : "source"}`}
        >
          <div className="cx-window-bar">
            <div
              className="cx-segmented"
              role="group"
              aria-label={`${isBlock ? "Block" : "Component"} view`}
            >
              {["Preview", "Source"].map((value) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={tab === value}
                  onClick={() => setTab(value)}
                >
                  {value === "Source" ? (
                    <Code2 size={14} aria-hidden="true" />
                  ) : (
                    <Eye size={14} aria-hidden="true" />
                  )}
                  {value}
                </button>
              ))}
            </div>
            <div className="cx-window-actions">
              <PreviewStage item={item} />
              <a className="cx-ghost-link" href="#installation">
                Install
                <ArrowDown size={13} aria-hidden="true" />
              </a>
            </div>
          </div>
          {tab === "Preview" ? (
            <div className={`cx-stage detail-preview detail-${item.name}`}>
              <Example key={item.name} name={item.name} expanded />
            </div>
          ) : (
            <div className="cx-source source-view dark">
              <div className="cx-source-bar">
                <label className="sr-only" htmlFor="source-file">
                  Source file
                </label>
                <select
                  className="native-select"
                  id="source-file"
                  value={sourceFile}
                  onChange={(event) => setSourceFile(event.target.value)}
                >
                  {files.map((file) => (
                    <option key={file} value={file}>
                      {file}.tsx
                    </option>
                  ))}
                </select>
                <span className="cx-source-note">
                  {files.length > 1
                    ? `${files.length} files, installed together`
                    : "Installed as one file"}
                </span>
                <CopyButton text={source} label="Copy source" />
              </div>
              <HighlightedCode text={source} language="tsx" />
            </div>
          )}
        </section>
        {[
          "stat-card",
          "kpi-card",
          "metric-group",
          "data-table",
          "advanced-data-table",
        ].includes(item.name) && (
          <p className="cx-callout">
            {item.name === "stat-card" ||
            item.name === "kpi-card" ||
            item.name === "metric-group" ? (
              <>
                Start with <Link to="/components/stat-card">Stat card</Link> for
                a formatted value and an explicit trend. Choose{" "}
                <Link to="/components/kpi-card">KPI card</Link> for numeric
                formatting and fractional deltas, or{" "}
                <Link to="/components/metric-group">Metric group</Link> for
                related values on one surface. Both cards use{" "}
                <code>sparkline</code> for chart data.
              </>
            ) : (
              <>
                Start with <Link to="/components/data-table">Data table</Link>{" "}
                for search, sorting, and pagination. Choose{" "}
                <Link to="/components/advanced-data-table">
                  Interactive table
                </Link>{" "}
                when you need row selection, column controls, or bulk actions.
              </>
            )}
          </p>
        )}
        <div className="cx-prose">
          <h2 id="installation">Installation</h2>
          <p>
            Requires an initialized shadcn/ui project with React and Tailwind
            CSS v4.
          </p>
          <Command text={command(item.name)} />
          <p className="cx-note">
            The CLI adds the source to <code>components/overtrue/</code> and
            installs its dependencies.{" "}
            <Link to="/docs">New to overtrue/ui? Start here.</Link>
            {" · "}
            <a href={`/r/${item.name}.json`}>Registry JSON</a>
          </p>
          <h2 id="usage">Usage</h2>
          <p>
            {isBlock
              ? "A starting point for your page. Edit the installed layout, fields, and actions for your product."
              : "A minimal example. The preview above demonstrates sample data and additional variants."}
          </p>
          <Command text={usage} label="React" language="tsx" />
          {"api" in item && (
            <>
              <h2 id="props">API reference</h2>
              <div className="cx-props api-table-scroll">
                <table className="api-table">
                  <thead>
                    <tr>
                      <th scope="col">Prop</th>
                      <th scope="col">Type</th>
                      <th scope="col">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {item.api.map(([prop, type, details]) => (
                      <tr key={prop}>
                        <th scope="row">
                          <code>{prop}</code>
                        </th>
                        <td>
                          <code>{type}</code>
                        </td>
                        <td>{inlineCode(details)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          <h2 id="customize">Make it yours</h2>
          <p>
            {inlineCode("notes" in item
              ? item.notes
              : item.name === "analytics-overview"
                ? "Pass AnalyticsReport[] through reports to replace the sample periods. The selector changes every panel together; CSV export uses the selected report. Traffic totals, source totals, and the first funnel stage should agree. Pass reports={[]} for the empty state. All included data is fictional."
                : item.name === "stat-card"
                  ? 'Use positiveTrend="down" for metrics where a decrease is good. Direction and meaning are separate: the arrow shows the movement, while color and accessible text describe its impact. Add sparkline data or an icon when they help explain the metric.'
                  : item.name === "metric-chart"
                    ? "Add previous to data points for a dashed comparison series. Set seriesLabel, comparisonLabel, valueFormatter, and axisFormatter for your units. Missing previous values remain gaps. An empty array renders an explicit no-data state."
                    : item.name === "sparkline"
                      ? "Provide a descriptive label for the text alternative. Use filled={false} for a line-only trend, and className to inherit a semantic color. Empty, single-point, and constant series are supported. Use MetricChart when people need to inspect individual values."
                      : item.name === "ranked-list"
                        ? "Rows are sorted by value without changing your input. Bar widths compare against the largest value; percentages use the sum of all rows. Optional icon and href fields add context or drill-down navigation. Negative and non-finite values are treated as zero."
                        : item.name === "conversion-funnel"
                          ? "Supply stages in journey order with stable IDs. Each stage shows its share of the first stage and its conversion from the previous stage. Missing denominators display an unavailable state, never an invented rate. Negative and non-finite counts are treated as zero."
                          : item.name === "data-table"
                            ? "Supply stable row IDs with getRowId. Columns define a searchable and sortable value; use render for custom cells. Filtering and pagination run on the client."
                            : item.name === "dashboard"
                              ? "All metrics and members are example data. Navigation, filtering, report export, and local settings work in the demo. Connect your API and authentication before using it as a real console."
                              : "Edit the installed TypeScript source to fit your product. Components inherit your semantic color tokens and support the .dark theme convention.")}
          </p>
          <p className="cx-note">
            {item.dependencies.length
              ? `shadcn/ui dependencies: ${item.dependencies.join(", ")}.`
              : "No additional shadcn/ui primitives required."}{" "}
            {(item.name === "metric-chart" ||
              item.name === "dashboard" ||
              item.name === "analytics-overview") &&
              "Charts use Recharts 2.x."}
          </p>
        </div>
        <nav className="cx-pager" aria-label={`More ${collection.toLowerCase()}`}>
          {previous ? (
            <Link to={catalogPath(previous)} rel="prev">
              <small>
                <ArrowLeft size={13} aria-hidden="true" /> Previous
              </small>
              {previous.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link to={catalogPath(next)} rel="next" className="is-next">
              <small>
                Next <ArrowRight size={13} aria-hidden="true" />
              </small>
              {next.title}
            </Link>
          )}
        </nav>
        <nav className="cx-guides" aria-label="Component guides">
          <Link to="/docs/composition">
            <span>
              <small>Put it to work</small>Building a page
            </span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link to="/docs/troubleshooting">
            <span>
              <small>Need a hand?</small>Troubleshooting
            </span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </nav>
      </article>
    </main>
  );
}
function Docs() {
  return <DocsHome />;
}
function Examples() {
  return <ExamplesGallery />;
}
function NotFound() {
  return <NotFoundView />;
}
/** `?stage=1` on a component or block page renders only its preview, for the full-screen stage. */
function stageItem(pathname: string, search: string) {
  if (!new URLSearchParams(search).has(STAGE_PARAM)) return undefined;
  const match = pathname.match(/^\/(components|blocks)\/([^/]+)\/?$/);
  return match ? catalog.find((item) => item.name === match[2]) : undefined;
}
function App() {
  const location = useLocation();
  const staged = stageItem(location.pathname, location.search);
  if (staged) return <StageFrame name={staged.name} />;
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <div id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/components" element={<Catalog />} />
          <Route path="/components/:name" element={<ComponentPage />} />
          <Route path="/blocks" element={<Catalog blocks />} />
          <Route path="/blocks/:id" element={<BlockPage />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/docs/:slug" element={<GuidePage />} />
          <Route path="/examples" element={<Examples />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeStudioProvider>
        <App />
      </ThemeStudioProvider>
    </BrowserRouter>
  </StrictMode>,
);
