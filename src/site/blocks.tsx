import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  IconArrowLeft,
  IconArrowRight,
  IconArrowUpRight,
  IconDeviceDesktop,
  IconDeviceMobile,
  IconArrowDown,
  IconCode,
  IconEye,
} from "@tabler/icons-react";
import cards from "../blocks/catalog.json";
import { Command, CopyAction, CopyButton, HighlightedCode } from "./code";
import { FitPreview } from "./fit-preview";
import { SearchField } from "@/registry/overtrue/search-field";

const sources = new Map(
  Object.entries(
    import.meta.glob<string>("../blocks/registry/*.tsx", {
      query: "?raw",
      import: "default",
    }),
  ),
);
const categories = [
  "All cards",
  ...new Set(cards.map((card) => card.category)),
];
const pageSize = 12;
function CardPreview({
  id,
  title,
  expanded = false,
  mobile = false,
}: {
  id: string;
  title: string;
  expanded?: boolean;
  mobile?: boolean;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [theme, setTheme] = useState(
    document.documentElement.classList.contains("dark") ? "dark" : "light",
  );
  const [height, setHeight] = useState(420);
  useEffect(() => {
    const observer = new MutationObserver(() =>
      setTheme(
        document.documentElement.classList.contains("dark") ? "dark" : "light",
      ),
    );
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    const resize = (event: MessageEvent) => {
      if (
        event.origin === location.origin &&
        event.source === frame.current?.contentWindow &&
        event.data?.type === "overtrue-card-size" &&
        event.data.id === id &&
        Number.isFinite(event.data.height)
      )
        setHeight(Math.max(100, event.data.height));
    };
    window.addEventListener("message", resize);
    return () => {
      observer.disconnect();
      window.removeEventListener("message", resize);
    };
  }, [id]);
  const preview = (
    <iframe
      key={`${id}:${theme}`}
      ref={frame}
      src={`/card-preview.html?id=${encodeURIComponent(id)}&theme=${theme}`}
      title={`${title} preview`}
      loading="lazy"
      style={{ height }}
    />
  );
  return (
    <div
      className={`card-live-preview ${expanded ? "is-expanded" : ""} ${mobile ? "is-mobile" : ""}`}
    >
      {expanded ? (
        preview
      ) : (
        <FitPreview height={320} fit="width">
          {preview}
        </FitPreview>
      )}
    </div>
  );
}
export function CardCollection() {
  const [params, setParams] = useSearchParams();
  const search = useRef<HTMLInputElement>(null);
  const query = params.get("q") ?? "";
  const requestedCategory = params.get("category") ?? "All cards";
  const category = categories.includes(requestedCategory)
    ? requestedCategory
    : "All cards";
  const matches = cards.filter(
    (card) =>
      (category === "All cards" || category === card.category) &&
      `${card.title} ${card.keywords.join(" ")} ${card.category} ${card.pages.map((p) => p.title).join(" ")}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const totalPages = Math.max(1, Math.ceil(matches.length / pageSize));
  const current = Math.max(
    1,
    Math.min(totalPages, Math.trunc(Number(params.get("page"))) || 1),
  );
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: true });
    if (key === "page")
      document
        .getElementById("card-collection-title")
        ?.scrollIntoView({ block: "start" });
  };
  return (
    <section
      className="card-collection"
      aria-labelledby="card-collection-title"
    >
      <div className="cx-section-head">
        <p className="cx-eyebrow">Card patterns</p>
        <h2 id="card-collection-title">Focused cards, one install each</h2>
        <p>
          {cards.length} focused pieces from the workspace. Charts, forms, and
          lists with sample data and local interactions.
        </p>
      </div>
      <div className="card-filters">
        <SearchField
          ref={search}
          containerClassName="cx-search"
          label="Search card blocks"
          placeholder="Search cards, charts, forms…"
          value={query}
          onValueChange={(value) => update("q", value)}
          autoComplete="off"
          spellCheck={false}
          name="q"
        />
        <label className="card-category">
          <span className="sr-only">Category</span>
          <select
            className="native-select"
            aria-label="Card category"
            value={category}
            onChange={(e) => update("category", e.target.value)}
          >
            {categories.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <p className="card-result-count" role="status">
          <strong>{matches.length}</strong> of {cards.length} card patterns
          {totalPages > 1 ? ` · page ${current} of ${totalPages}` : ""}
        </p>
      </div>
      <div className="card-library-grid">
        {matches
          .slice((current - 1) * pageSize, current * pageSize)
          .map((card) => (
            <article className="card-library-tile" key={card.id}>
              <Link className="card-library-link" to={`/blocks/${card.id}`}>
                <div inert aria-hidden="true">
                  <CardPreview
                    id={card.id}
                    title={card.title}
                  />
                </div>
                <div className="tile-caption">
                  <span>
                    <strong>{card.title}</strong>
                    <small>
                      {card.category}
                      {card.collection ? " · Collection" : ""}
                    </small>
                  </span>
                  <IconArrowUpRight size={16} aria-hidden="true" />
                </div>
              </Link>
            </article>
          ))}
      </div>
      {!matches.length && (
        <div className="cx-empty search-empty">
          <h3>No matching cards.</h3>
          <p>Try another term or category.</p>
          <button
            type="button"
            className="cx-button"
            onClick={() => {
              const next = new URLSearchParams(window.location.search);
              for (const key of ["q", "category", "page"]) next.delete(key);
              setParams(next, { replace: true });
              search.current?.focus();
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      {totalPages > 1 && (
        <nav className="card-pagination" aria-label="Card pagination">
          <button
            type="button"
            className="cx-button"
            disabled={current === 1}
            onClick={() => update("page", String(current - 1))}
          >
            <IconArrowLeft size={15} aria-hidden="true" />
            Previous
          </button>
          <span>
            Page {current} of {totalPages}
          </span>
          <button
            type="button"
            className="cx-button"
            disabled={current === totalPages}
            onClick={() => update("page", String(current + 1))}
          >
            Next
            <IconArrowRight size={15} aria-hidden="true" />
          </button>
        </nav>
      )}
    </section>
  );
}
export function CardBlockPage() {
  const { id } = useParams();
  const card = cards.find((card) => card.id === id);
  const [view, setView] = useState("Preview"),
    [mobile, setMobile] = useState(false),
    [source, setSource] = useState(""),
    [sourceError, setSourceError] = useState(false);
  useEffect(() => {
    let active = true;
    setSource("");
    setSourceError(false);
    setView("Preview");
    const load = sources.get(`../blocks/registry/${id}.tsx`);
    if (load)
      load()
        .then((value) => {
          if (active) setSource(value);
        })
        .catch(() => {
          if (active) setSourceError(true);
        });
    return () => {
      active = false;
    };
  }, [id]);
  if (!card)
    return (
      <main className="section not-found">
        <h1>Card not found.</h1>
        <Link to="/blocks">Browse blocks</Link>
      </main>
    );
  const install = `npx shadcn@latest add ${location.origin}/r/card-${card.id}.json`;
  const showSource = () => {
    setView("Source");
    document
      .getElementById("component-preview")
      ?.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  return (
    <main className="cx card-block-page">
      <article className="cx-article">
        <Link className="cx-back" to="/blocks#card-collection-title">
          <IconArrowLeft size={14} aria-hidden="true" />
          All blocks
        </Link>
        <header className="cx-head">
          <p className="cx-eyebrow">
            {card.category}
            {card.collection ? " · Collection" : ""}
          </p>
          <h1>{card.title}</h1>
          <p className="cx-lede">
            An editable card from the workspace examples, with its original
            layout and interactions.
          </p>
          <div className="cx-actions">
            <CopyAction
              text={install}
              label="Copy install command"
              className="is-primary"
            />
            <button type="button" className="cx-button" onClick={showSource}>
              <IconCode size={15} aria-hidden="true" />
              View source
            </button>
          </div>
        </header>
        <nav className="cx-jump" aria-label="On this page">
          <span aria-hidden="true">On this page</span>
          <a href="#installation">Installation</a>
          <a href="#usage">Usage</a>
          <a href="#card-examples">Examples</a>
        </nav>
        <section
          className="cx-window"
          id="component-preview"
          aria-label={`${card.title} ${view === "Preview" ? "preview" : "source"}`}
        >
          <div className="cx-window-bar">
            <div className="cx-segmented" role="group" aria-label="Block view">
              {["Preview", "Source"].map((value) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={view === value}
                  onClick={() => setView(value)}
                >
                  {value === "Source" ? (
                    <IconCode size={14} aria-hidden="true" />
                  ) : (
                    <IconEye size={14} aria-hidden="true" />
                  )}
                  {value}
                </button>
              ))}
            </div>
            <div className="cx-window-actions">
              {view === "Preview" && (
                <div
                  className="cx-segmented"
                  role="group"
                  aria-label="Preview width"
                >
                  <button
                    type="button"
                    aria-label="Desktop preview"
                    aria-pressed={!mobile}
                    onClick={() => setMobile(false)}
                  >
                    <IconDeviceDesktop size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Mobile preview"
                    aria-pressed={mobile}
                    onClick={() => setMobile(true)}
                  >
                    <IconDeviceMobile size={15} aria-hidden="true" />
                  </button>
                </div>
              )}
              <a className="cx-ghost-link" href="#installation">
                Install <IconArrowDown size={13} aria-hidden="true" />
              </a>
            </div>
          </div>
          {view === "Preview" ? (
            <CardPreview
              id={card.id}
              title={card.title}
              expanded
              mobile={mobile}
            />
          ) : (
            <div className="cx-source source-view dark">
              <div className="cx-source-bar">
                <span className="cx-source-note" title={`${card.id}.tsx`}>
                  {card.id}.tsx
                </span>
                {source && (
                  <CopyButton text={source} label="Copy block source" />
                )}
              </div>
              {source ? (
                <HighlightedCode text={source} language="tsx" />
              ) : sourceError ? (
                <div className="cx-source-state">
                  <p role="alert">Source could not be loaded.</p>
                  <p>Check your connection and reload this page to try again.</p>
                  <button
                    type="button"
                    className="cx-button"
                    onClick={() => window.location.reload()}
                  >
                    Reload page
                  </button>
                </div>
              ) : (
                <div className="cx-source-state" role="status">
                  Loading source…
                </div>
              )}
            </div>
          )}
        </section>
        <div className="cx-split">
          <div className="cx-prose">
            <h2 id="installation">Installation</h2>
            <p>
              Install the card and its shared styling and interaction
              primitives.
            </p>
            <Command text={install} />
            <p className="cx-note">
              Includes scoped workspace styles. Demo imagery is hosted on
              ui.overtrue.xyz; replace it and the sample links with your own
              content.
            </p>
            <h2 id="usage">Usage</h2>
            <Command
              label="React"
              language="tsx"
              text={`import Block from "@/components/overtrue/blocks/${card.id}"\n\nexport default function Page() {\n  return <Block />\n}`}
            />
          </div>
          <aside className="cx-aside">
            <h2 id="card-examples">From the examples</h2>
            {card.pages.map((page) => (
              <a key={page.path} href={`/workspace/#${page.path}`}>
                {page.title}
                <IconArrowUpRight size={14} aria-hidden="true" />
              </a>
            ))}
            <a href={`/r/card-${card.id}.json`}>
              Registry JSON
              <IconArrowUpRight size={14} aria-hidden="true" />
            </a>
            <Link to="/docs">
              Installation guide
              <IconArrowRight size={14} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </article>
    </main>
  );
}
